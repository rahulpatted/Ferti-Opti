"""
Farmer Crop Records & Harvest Yield Tracking API
Handles saving recommended crops, tracking crop growth, and recording actual yields.
"""
import logging
from typing import Optional, List, Dict, Any
from datetime import datetime, timezone
from pydantic import BaseModel, Field
from fastapi import APIRouter, HTTPException, Depends, status
from bson import ObjectId
from backend.db.mongodb import get_crops_collection, serialize_doc
from backend.auth.security import get_current_user

logger = logging.getLogger("fertiopt.farmers")
router = APIRouter(prefix="/api/v1/farmer/crops", tags=["farmer-crops"])

class SaveCropRequest(BaseModel):
    crop_name: str = Field(..., description="Crop name (e.g. bengal_gram, jowar, maize)")
    crop_variety: Optional[str] = Field("Standard / Local", description="Seed variety e.g. JG-11, Annigeri-1, BGD-103")
    water_source: Optional[str] = Field("borewell", description="Water source: borewell, canal, rainfed")
    season: str = Field(..., description="Season (kharif, rabi, summer, annual)")
    area_acres: float = Field(..., ge=0.1, le=500.0, description="Planted area in acres")
    taluk: str = Field(..., description="Taluk where the crop is grown")
    district: Optional[str] = Field("gadag", description="District")
    soil_n: Optional[float] = Field(None, description="Nitrogen kg/acre")
    soil_p: Optional[float] = Field(None, description="Phosphorus kg/acre")
    soil_k: Optional[float] = Field(None, description="Potassium kg/acre")
    soil_ph: Optional[float] = Field(None, description="Soil pH")
    expected_yield_q_acre: float = Field(..., ge=0.0, description="Predicted yield in quintals per acre")
    expected_revenue_rs: Optional[float] = Field(0.0, description="Predicted revenue in Rupees")
    expected_profit_rs: Optional[float] = Field(0.0, description="Predicted profit in Rupees")
    notes: Optional[str] = Field("", description="Farmer notes or variety details")

class UpdateHarvestRequest(BaseModel):
    actual_yield_q_acre: float = Field(..., ge=0.0, description="Actual harvest yield in quintals per acre")
    actual_price_per_q: Optional[float] = Field(None, ge=0.0, description="Actual market selling price ₹/quintal")
    actual_revenue_rs: Optional[float] = Field(None, ge=0.0, description="Actual total revenue received in ₹")
    actual_fertilizer_cost_rs: Optional[float] = Field(None, ge=0.0, description="Actual money spent on fertilizers in ₹")
    crop_variety: Optional[str] = Field(None, description="Crop variety grown")
    water_source: Optional[str] = Field(None, description="Water source")
    fertilizer_adherence: Optional[str] = Field("fully_followed", description="Adherence: fully_followed, partially_followed, custom_fertilizers")
    weather_stress: Optional[str] = Field("normal", description="Weather stress: normal, drought, unseasonal_rain, extreme_heat")
    pest_disease_reported: Optional[str] = Field("none", description="Pests or diseases reported")
    issues_faced: Optional[str] = Field("", description="Any issues encountered: e.g. pest attacks, heavy rain, water shortage")
    farmer_rating: Optional[int] = Field(5, ge=1, le=5, description="Farmer satisfaction rating with recommendation (1-5)")
    feedback_notes: Optional[str] = Field("", description="Detailed farmer feedback")

@router.post("/save", summary="Save Recommended Crop to Farm History")
async def save_crop(req: SaveCropRequest, current_user: Dict[str, Any] = Depends(get_current_user)):
    crops_col = get_crops_collection()

    doc = {
        "farmer_id": current_user["id"],
        "farmer_name": current_user.get("name", "Farmer"),
        "farmer_contact": current_user.get("phone") or current_user.get("email"),
        "crop_name": req.crop_name.lower().strip(),
        "crop_variety": req.crop_variety.strip() if req.crop_variety else "Standard / Local",
        "water_source": (req.water_source or "borewell").lower().strip(),
        "season": req.season.lower().strip(),
        "area_acres": float(req.area_acres),
        "taluk": req.taluk.lower().strip(),
        "district": req.district.lower().strip(),
        "soil_n": req.soil_n,
        "soil_p": req.soil_p,
        "soil_k": req.soil_k,
        "soil_ph": req.soil_ph,
        "expected_yield_q_acre": float(req.expected_yield_q_acre),
        "expected_revenue_rs": float(req.expected_revenue_rs or 0.0),
        "expected_profit_rs": float(req.expected_profit_rs or 0.0),
        "actual_yield_q_acre": None,
        "actual_price_per_q": None,
        "actual_revenue_rs": None,
        "actual_fertilizer_cost_rs": None,
        "fertilizer_adherence": "fully_followed",
        "weather_stress": "normal",
        "pest_disease_reported": "none",
        "yield_gap_q_acre": None,
        "accuracy_percentage": None,
        "issues_faced": "",
        "farmer_rating": None,
        "feedback_notes": req.notes or "",
        "status": "growing",  # "growing" | "harvested"
        "sown_date": datetime.now(timezone.utc),
        "harvest_date": None,
        "created_at": datetime.now(timezone.utc),
    }

    result = await crops_col.insert_one(doc)
    doc["_id"] = result.inserted_id
    logger.info(f"Crop saved for farmer {current_user['name']}: {req.crop_name} on {req.area_acres} acres in {req.taluk}")
    return serialize_doc(doc)

@router.get("/history", summary="Get Current Farmer's Crop & Harvest History")
async def get_my_crops(current_user: Dict[str, Any] = Depends(get_current_user)):
    crops_col = get_crops_collection()
    cursor = crops_col.find({"farmer_id": current_user["id"]}).sort("created_at", -1)
    records = await cursor.to_list(length=100)
    return [serialize_doc(r) for r in records]

@router.patch("/{record_id}/harvest", summary="Log Actual Harvested Yield & Feedback")
async def log_harvest_yield(
    record_id: str,
    req: UpdateHarvestRequest,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    try:
        obj_id = ObjectId(record_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid crop record ID")

    crops_col = get_crops_collection()
    existing = await crops_col.find_one({"_id": obj_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Crop record not found")

    # Authorize: Must be the owner or admin
    if str(existing.get("farmer_id")) != current_user["id"] and current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="You can only update your own farm records")

    expected_yield = float(existing.get("expected_yield_q_acre") or 0.0)
    actual_yield = float(req.actual_yield_q_acre)

    # Calculate Yield Gap & Accuracy
    yield_gap = round(actual_yield - expected_yield, 2)
    if expected_yield > 0:
        pct_err = abs(yield_gap) / expected_yield * 100.0
        accuracy = round(max(0.0, min(100.0, 100.0 - pct_err)), 1)
    else:
        accuracy = 100.0

    update_fields = {
        "actual_yield_q_acre": actual_yield,
        "actual_price_per_q": req.actual_price_per_q,
        "actual_revenue_rs": req.actual_revenue_rs,
        "actual_fertilizer_cost_rs": req.actual_fertilizer_cost_rs,
        "yield_gap_q_acre": yield_gap,
        "accuracy_percentage": accuracy,
        "fertilizer_adherence": req.fertilizer_adherence or existing.get("fertilizer_adherence", "fully_followed"),
        "weather_stress": req.weather_stress or existing.get("weather_stress", "normal"),
        "pest_disease_reported": req.pest_disease_reported or existing.get("pest_disease_reported", "none"),
        "issues_faced": req.issues_faced or "",
        "farmer_rating": req.farmer_rating or 5,
        "feedback_notes": req.feedback_notes or "",
        "status": "harvested",
        "harvest_date": datetime.now(timezone.utc),
        "updated_at": datetime.now(timezone.utc),
    }

    if req.crop_variety:
        update_fields["crop_variety"] = req.crop_variety
    if req.water_source:
        update_fields["water_source"] = req.water_source

    await crops_col.update_one({"_id": obj_id}, {"$set": update_fields})
    updated = await crops_col.find_one({"_id": obj_id})

    logger.info(f"Harvest logged for record {record_id}: Exp={expected_yield} Q, Act={actual_yield} Q (Gap={yield_gap} Q, Acc={accuracy}%)")
    return serialize_doc(updated)

@router.delete("/{record_id}", summary="Delete Crop Record")
async def delete_crop(record_id: str, current_user: Dict[str, Any] = Depends(get_current_user)):
    try:
        obj_id = ObjectId(record_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid crop record ID")

    crops_col = get_crops_collection()
    query = {"_id": obj_id} if current_user.get("role") == "admin" else {"_id": obj_id, "farmer_id": current_user["id"]}
    res = await crops_col.delete_one(query)
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Crop record not found or not authorized to delete")
    return {"message": "Crop record deleted successfully", "id": record_id}

