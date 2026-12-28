"""
Independent Artifact Verification & Manifest Re-Hasher
tests/scenario_regression/verify_manifest_and_safe_exits.py

Independently verifies:
1. Recomputes raw SHA-256 byte digests for all manifest-registered files.
2. Independent reference check for safe exits directly against the raw agronomic limits,
   completely decoupled from candidate selection code, eliminating self-referential verification.
"""

import os
import sys
import json
import hashlib
import pandas as pd

# Raw authoritative limits table (Decoupled Reference Specification)
REFERENCE_AGRONOMIC_LIMITS = {
    "rabi_jowar": {"season": "rabi", "ph_min": 6.5, "ph_max": 8.5, "irr_req": False},
    "bengal_gram": {"season": "rabi", "ph_min": 6.8, "ph_max": 8.5, "irr_req": False},
    "sunflower_rabi": {"season": "rabi", "ph_min": 6.5, "ph_max": 8.0, "irr_req": False},
    "wheat_irrigated": {"season": "rabi", "ph_min": 6.5, "ph_max": 7.8, "irr_req": True},
    "wheat_rainfed": {"season": "rabi", "ph_min": 7.0, "ph_max": 8.2, "irr_req": False},
    "cotton_bt_irrigated": {"season": "kharif", "ph_min": 6.5, "ph_max": 8.5, "irr_req": True},
    "cotton_rainfed": {"season": "kharif", "ph_min": 6.5, "ph_max": 8.2, "irr_req": False},
    "kharif_jowar": {"season": "kharif", "ph_min": 6.2, "ph_max": 8.0, "irr_req": False},
    "maize_irrigated": {"season": "kharif", "ph_min": 6.0, "ph_max": 7.8, "irr_req": True},
    "maize_rainfed": {"season": "kharif", "ph_min": 6.0, "ph_max": 7.5, "irr_req": False},
    "red_gram": {"season": "kharif", "ph_min": 6.5, "ph_max": 8.0, "irr_req": False},
    "green_gram": {"season": "kharif", "ph_min": 6.3, "ph_max": 7.8, "irr_req": False},
    "groundnut_rainfed": {"season": "kharif", "ph_min": 6.0, "ph_max": 7.5, "irr_req": False},
    "groundnut_summer": {"season": "summer", "ph_min": 6.0, "ph_max": 7.5, "irr_req": True},
    "bajra": {"season": "kharif", "ph_min": 6.0, "ph_max": 8.2, "irr_req": False},
    "soybean": {"season": "kharif", "ph_min": 6.5, "ph_max": 7.5, "irr_req": False},
    "chilli_byadgi": {"season": "kharif", "ph_min": 6.0, "ph_max": 7.5, "irr_req": False},
}


def verify_manifest_hashes(manifest_path: str, workspace_root: str) -> bool:
    print(f"--> Verifying Manifest Integrity: {manifest_path}")
    with open(manifest_path, "r", encoding="utf-8") as fp:
        manifest = json.load(fp)

    registered_digests = manifest.get("artifact_sha256_digests", {})
    all_match = True

    for rel_path, expected_hash in registered_digests.items():
        full_path = os.path.join(workspace_root, rel_path)
        if not os.path.exists(full_path):
            print(f"  [MISSING] {rel_path} does not exist on disk!")
            all_match = False
            continue

        with open(full_path, "rb") as fp:
            recomputed = hashlib.sha256(fp.read()).hexdigest()

        if recomputed == expected_hash:
            print(f"  [PASS] {rel_path}: {recomputed[:16]}... matches manifest.")
        else:
            print(f"  [FAIL] {rel_path}: Recomputed {recomputed} != Expected {expected_hash}")
            all_match = False

    return all_match


def independent_safe_exit_audit(csv_path: str) -> bool:
    print(f"\n--> Running Independent Reference Check on Safe Exits: {csv_path}")
    df = pd.read_csv(csv_path)
    safe_exits = df[df["recommendation_status"] == "NO_SUITABLE_CANDIDATE"]

    total_safe = len(safe_exits)
    unique_ids = safe_exits["scenario_id"].nunique()
    print(f"  Total Safe-Exit Records: {total_safe}")
    print(f"  Unique Scenario IDs: {unique_ids}")
    assert total_safe == unique_ids, "Duplicate scenario IDs detected in safe exit records!"

    unjustified_exits = 0

    for idx, row in safe_exits.iterrows():
        scen_id = row["scenario_id"]
        season = str(row["season"]).lower().strip()
        soil_ph = float(row["soil_ph"])
        irr = bool(row["irrigation_available"])

        eligible_crops_in_scenario = []

        for crop, limits in REFERENCE_AGRONOMIC_LIMITS.items():
            # Check 1: Season Gate
            if limits["season"] != season:
                continue

            # Check 2: Mandatory Irrigation Gate
            if limits["irr_req"] and not irr:
                continue

            # Check 3: Biological pH Envelope Gate
            if soil_ph < limits["ph_min"] or soil_ph > limits["ph_max"]:
                continue

            # If all 3 pass, crop is feasible
            eligible_crops_in_scenario.append(crop)

        if len(eligible_crops_in_scenario) > 0:
            print(f"  [VIOLATION] {scen_id} emitted safe exit but {eligible_crops_in_scenario} are feasible!")
            unjustified_exits += 1

    print(f"  Independent Reference Check Complete: {unjustified_exits} unjustified safe exits found.")
    return (unjustified_exits == 0)


if __name__ == "__main__":
    ws_root = "d:/Majorproject"
    manifest = os.path.join(ws_root, "outputs/scenario_regression/run_milestone_4_10k/run_manifest.json")
    results_csv = os.path.join(ws_root, "outputs/scenario_regression/run_milestone_4_10k/m4_10k_scenario_results.csv")

    h_ok = verify_manifest_hashes(manifest, ws_root)
    s_ok = independent_safe_exit_audit(results_csv)

    if h_ok and s_ok:
        print("\nALL INDEPENDENT AUDIT CHECKS PASSED SUCCESSFULLY.")
        sys.exit(0)
    else:
        print("\nINDEPENDENT AUDIT DETECTED FAILURES.")
        sys.exit(1)
