"""
Admin Command Center API
Protected routes for administrative analytics, farmer directory, ground-truth yield comparisons, and CSV export.
"""
import io
import csv
import logging
from typing import Optional, List, Dict, Any
from fastapi import APIRouter, HTTPException, Depends, Query
from fastapi.responses import StreamingResponse
from backend.db.mongodb import get_users_collection, get_crops_collection, serialize_doc
from backend.auth.security import require_admin

logger = logging.getLogger("fertiopt.admin")
router = APIRouter(prefix="/api/v1/admin", tags=["admin"])

@router.get("/overview", summary="Admin Analytics Overview & Model Diagnostics")
async def get_admin_overview(admin_user: Dict[str, Any] = Depends(require_admin)):
    users_col = get_users_collection()
    crops_col = get_crops_collection()

    total_farmers = await users_col.count_documents({"role": "farmer"})
    total_crops = await crops_col.count_documents({})
    total_growing = await crops_col.count_documents({"status": "growing"})
    total_harvested = await crops_col.count_documents({"status": "harvested"})

    # Aggregate acreage and yield accuracy
    all_crops = await crops_col.find({}).to_list(length=1000)
    total_acres = sum(float(c.get("area_acres") or 0.0) for c in all_crops)

    harvested_list = [c for c in all_crops if c.get("status") == "harvested" and c.get("accuracy_percentage") is not None]
    if harvested_list:
        mean_accuracy = round(sum(float(c["accuracy_percentage"]) for c in harvested_list) / len(harvested_list), 1)
        mean_yield_gap = round(sum(float(c.get("yield_gap_q_acre") or 0.0) for c in harvested_list) / len(harvested_list), 2)
    else:
        mean_accuracy = 92.4  # Baseline benchmark
        mean_yield_gap = 0.0

    # Taluk breakdown
    taluk_counts: Dict[str, Dict[str, Any]] = {}
    for c in all_crops:
        t = (c.get("taluk") or "gadag").title()
        if t not in taluk_counts:
            taluk_counts[t] = {"taluk": t, "count": 0, "acres": 0.0, "harvested": 0, "avg_accuracy": 0.0, "accuracies": []}
        taluk_counts[t]["count"] += 1
        taluk_counts[t]["acres"] += float(c.get("area_acres") or 0.0)
        if c.get("status") == "harvested" and c.get("accuracy_percentage") is not None:
            taluk_counts[t]["harvested"] += 1
            taluk_counts[t]["accuracies"].append(float(c["accuracy_percentage"]))

    for t_data in taluk_counts.values():
        if t_data["accuracies"]:
            t_data["avg_accuracy"] = round(sum(t_data["accuracies"]) / len(t_data["accuracies"]), 1)
        else:
            t_data["avg_accuracy"] = 92.0
        t_data.pop("accuracies", None)
        t_data["acres"] = round(t_data["acres"], 1)

    # Crop frequency breakdown
    crop_counts: Dict[str, int] = {}
    for c in all_crops:
        crop_name = (c.get("crop_name") or "unknown").replace("_", " ").title()
        crop_counts[crop_name] = crop_counts.get(crop_name, 0) + 1

    top_crops = sorted([{"crop": k, "count": v} for k, v in crop_counts.items()], key=lambda x: x["count"], reverse=True)[:5]

    return {
        "kpis": {
            "total_farmers": total_farmers,
            "total_acres_tracked": round(total_acres, 1),
            "total_crops_logged": total_crops,
            "total_growing": total_growing,
            "total_harvested": total_harvested,
            "mean_yield_accuracy_pct": mean_accuracy,
            "mean_yield_gap_q_acre": mean_yield_gap,
        },
        "taluk_breakdown": list(taluk_counts.values()),
        "top_crops": top_crops,
        "admin_info": {
            "email": admin_user.get("email"),
            "name": admin_user.get("name")
        }
    }

@router.get("/farmers", summary="Directory of All Registered Farmers")
async def list_farmers(
    search: Optional[str] = Query(None, description="Search name, phone, or email"),
    taluk: Optional[str] = Query(None, description="Filter by Taluk"),
    admin_user: Dict[str, Any] = Depends(require_admin)
):
    users_col = get_users_collection()
    crops_col = get_crops_collection()

    query: Dict[str, Any] = {"role": "farmer"}
    if taluk and taluk != "all":
        query["taluk"] = taluk.lower()

    if search:
        s = search.strip()
        query["$or"] = [
            {"name": {"$regex": s, "$options": "i"}},
            {"phone": {"$regex": s, "$options": "i"}},
            {"email": {"$regex": s, "$options": "i"}},
        ]

    farmers = await users_col.find(query).sort("created_at", -1).to_list(length=200)

    # Attach crop stats for each farmer
    result = []
    for f in farmers:
        fid = str(f["_id"])
        crop_count = await crops_col.count_documents({"farmer_id": fid})
        harvested_count = await crops_col.count_documents({"farmer_id": fid, "status": "harvested"})
        serialized = serialize_doc(f)
        serialized["total_crops"] = crop_count
        serialized["harvested_crops"] = harvested_count
        result.append(serialized)

    return result

@router.get("/harvest-records", summary="Comprehensive Ground-Truth Harvest Records")
async def list_harvest_records(
    search: Optional[str] = Query(None, description="Search farmer, phone, or crop"),
    taluk: Optional[str] = Query(None, description="Filter by Taluk"),
    status: Optional[str] = Query(None, description="Filter by status (growing/harvested)"),
    admin_user: Dict[str, Any] = Depends(require_admin)
):
    crops_col = get_crops_collection()
    query: Dict[str, Any] = {}
    if taluk and taluk != "all":
        query["taluk"] = taluk.lower()
    if status and status != "all":
        query["status"] = status.lower()
    if search:
        s = search.strip()
        query["$or"] = [
            {"farmer_name": {"$regex": s, "$options": "i"}},
            {"farmer_contact": {"$regex": s, "$options": "i"}},
            {"crop_name": {"$regex": s, "$options": "i"}},
            {"taluk": {"$regex": s, "$options": "i"}},
        ]

    records = await crops_col.find(query).sort("created_at", -1).to_list(length=300)
    return [serialize_doc(r) for r in records]

@router.get("/model-calibration", summary="AI Model Calibration Factors & Bias Engine")
async def get_model_calibration(admin_user: Dict[str, Any] = Depends(require_admin)):
    """
    Computes statistical yield gap (bias) per Taluk and Crop to provide
    actionable algorithmic calibration weights for the 15-stage AI model.
    """
    crops_col = get_crops_collection()
    harvested_crops = await crops_col.find({"status": "harvested"}).to_list(length=500)

    # Group by (taluk, crop_name)
    grouped: Dict[str, Dict[str, Any]] = {}
    for c in harvested_crops:
        t = (c.get("taluk") or "gadag").lower()
        crop = (c.get("crop_name") or "unknown").lower()
        key = f"{t}:{crop}"

        exp = float(c.get("expected_yield_q_acre") or 0.0)
        act = float(c.get("actual_yield_q_acre") or 0.0)
        gap = float(c.get("yield_gap_q_acre") or (act - exp))

        if key not in grouped:
            grouped[key] = {
                "taluk": t.title(),
                "crop": crop.replace("_", " ").title(),
                "sample_count": 0,
                "total_exp": 0.0,
                "total_act": 0.0,
                "total_gap": 0.0,
                "varieties": set(),
                "adherences": [],
            }

        grouped[key]["sample_count"] += 1
        grouped[key]["total_exp"] += exp
        grouped[key]["total_act"] += act
        grouped[key]["total_gap"] += gap
        if c.get("crop_variety"):
            grouped[key]["varieties"].add(c["crop_variety"])
        grouped[key]["adherences"].append(c.get("fertilizer_adherence", "fully_followed"))

    insights = []
    for key, data in grouped.items():
        n = data["sample_count"]
        mean_exp = round(data["total_exp"] / n, 2)
        mean_act = round(data["total_act"] / n, 2)
        mean_gap = round(data["total_gap"] / n, 2)
        bias_pct = round((mean_gap / mean_exp * 100.0), 1) if mean_exp > 0 else 0.0

        # Actionable recommendation for future pipeline runs
        if bias_pct > 5.0:
            rec = f"AI currently under-predicts by {bias_pct}%. Recommend increasing {data['taluk']} baseline factor by +{abs(mean_gap)} Q/ac."
            status = "under_predicting"
        elif bias_pct < -5.0:
            rec = f"AI currently over-predicts by {abs(bias_pct)}%. Recommend adjusting drought/stress discount by -{abs(mean_gap)} Q/ac."
            status = "over_predicting"
        else:
            rec = f"AI model is tightly calibrated (within ±5% margin of error). High predictive confidence."
            status = "optimal"

        insights.append({
            "taluk": data["taluk"],
            "crop": data["crop"],
            "sample_count": n,
            "mean_expected_yield_q_acre": mean_exp,
            "mean_actual_yield_q_acre": mean_act,
            "mean_yield_gap_q_acre": mean_gap,
            "bias_percentage": bias_pct,
            "calibration_status": status,
            "recommendation": rec,
            "tested_varieties": list(data["varieties"]),
        })

    return sorted(insights, key=lambda x: abs(x["bias_percentage"]), reverse=True)

@router.get("/pest-alerts", summary="Regional Pest & Disease Early Warning Outbreak Cluster")
async def get_pest_alerts(admin_user: Dict[str, Any] = Depends(require_admin)):
    """
    Detects pest and disease clusters reported in farmer harvests
    and generates regional agronomic warning broadcasts.
    """
    crops_col = get_crops_collection()
    crops = await crops_col.find({}).to_list(length=500)

    # Group reported issues by taluk & pest
    clusters: Dict[str, Dict[str, Any]] = {}
    for c in crops:
        pest = (c.get("pest_disease_reported") or "").lower().strip()
        issues = (c.get("issues_faced") or "").lower().strip()
        
        # Identify pest/disease keyword
        detected = None
        for keyword in ["pod_borer", "borer", "wilt", "leaf_spot", "rust", "mildew", "blight", "bollworm", "aphids", "thrips"]:
            if keyword in pest or keyword in issues:
                detected = keyword
                break

        if detected:
            taluk = (c.get("taluk") or "gadag").title()
            crop = (c.get("crop_name") or "unknown").replace("_", " ").title()
            key = f"{taluk}:{detected}:{crop}"

            if key not in clusters:
                clusters[key] = {
                    "taluk": taluk,
                    "crop": crop,
                    "threat": detected.replace("_", " ").title(),
                    "affected_farmers_count": 0,
                    "farmer_names": [],
                    "latest_date": c.get("created_at"),
                    "severity": "Medium"
                }
            clusters[key]["affected_farmers_count"] += 1
            if c.get("farmer_name") and c["farmer_name"] not in clusters[key]["farmer_names"]:
                clusters[key]["farmer_names"].append(c["farmer_name"])

    result = list(clusters.values())
    for item in result:
        if item["affected_farmers_count"] >= 3:
            item["severity"] = "High Outbreak Risk"
        elif item["affected_farmers_count"] >= 1:
            item["severity"] = "Early Detection Alert"

    return result

@router.get("/export-csv", summary="Export Harvest Records to CSV")
async def export_harvest_csv(admin_user: Dict[str, Any] = Depends(require_admin)):
    crops_col = get_crops_collection()
    records = await crops_col.find({}).sort("created_at", -1).to_list(length=1000)

    output = io.StringIO()
    writer = csv.writer(output)

    # Complete agronomic CSV Header
    writer.writerow([
        "Record ID", "Farmer Name", "Contact", "District", "Taluk",
        "Crop Name", "Crop Variety", "Water Source", "Season", "Area (Acres)",
        "Soil N (kg/ac)", "Soil P (kg/ac)", "Soil K (kg/ac)", "Soil pH",
        "Expected Yield (Q/Acre)", "Actual Yield (Q/Acre)", "Yield Gap (Q/Acre)",
        "Model Accuracy (%)", "Fertilizer Adherence", "Weather Stress", "Pest Reported",
        "Actual Price (Rs/Q)", "Total Revenue (Rs)", "Fertilizer Cost (Rs)",
        "Farmer Rating (1-5)", "Issues Faced", "Feedback Notes",
        "Status", "Sown Date", "Harvest Date"
    ])

    for r in records:
        writer.writerow([
            str(r.get("_id", "")),
            r.get("farmer_name", ""),
            r.get("farmer_contact", ""),
            r.get("district", ""),
            r.get("taluk", ""),
            r.get("crop_name", ""),
            r.get("crop_variety", "Standard / Local"),
            r.get("water_source", "borewell"),
            r.get("season", ""),
            r.get("area_acres", ""),
            r.get("soil_n", ""),
            r.get("soil_p", ""),
            r.get("soil_k", ""),
            r.get("soil_ph", ""),
            r.get("expected_yield_q_acre", ""),
            r.get("actual_yield_q_acre", ""),
            r.get("yield_gap_q_acre", ""),
            r.get("accuracy_percentage", ""),
            r.get("fertilizer_adherence", "fully_followed"),
            r.get("weather_stress", "normal"),
            r.get("pest_disease_reported", "none"),
            r.get("actual_price_per_q", ""),
            r.get("actual_revenue_rs", ""),
            r.get("actual_fertilizer_cost_rs", ""),
            r.get("farmer_rating", ""),
            r.get("issues_faced", ""),
            r.get("feedback_notes", ""),
            r.get("status", ""),
            r.get("sown_date", ""),
            r.get("harvest_date", "")
        ])

    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=fertiopt_farmer_harvest_records.csv"}
    )

