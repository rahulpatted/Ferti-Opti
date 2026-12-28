"""
Authentication API Router
Handles registration, login (supporting either Phone Number OR Email), and user profile.
"""
import re
import logging
from typing import Optional, Dict, Any
from datetime import datetime, timezone
from pydantic import BaseModel, Field
from fastapi import APIRouter, HTTPException, Depends, status
from backend.db.mongodb import get_users_collection, serialize_doc
from backend.auth.security import (
    hash_password,
    verify_password,
    create_access_token,
    get_current_user,
)

logger = logging.getLogger("fertiopt.auth.routes")
router = APIRouter(prefix="/api/v1/auth", tags=["authentication"])

class RegisterRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=100, description="Farmer or User Full Name")
    identifier: str = Field(..., min_length=3, max_length=120, description="Email address OR 10-digit mobile number")
    password: str = Field(..., min_length=4, max_length=100, description="Password or PIN")
    taluk: Optional[str] = Field("gadag", description="Taluk in Karnataka")
    district: Optional[str] = Field("gadag", description="District in Karnataka")
    farm_size_acres: Optional[float] = Field(5.0, ge=0.1, le=500.0, description="Land size in acres")

class LoginRequest(BaseModel):
    identifier: str = Field(..., min_length=3, max_length=120, description="Email address OR Mobile number")
    password: str = Field(..., min_length=3, description="Password or PIN")

class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: Dict[str, Any]

def parse_identifier(raw: str) -> tuple[str, str]:
    """
    Determines whether the identifier is an email or phone number.
    Returns: ('email' | 'phone', clean_value)
    """
    clean = raw.strip().lower()
    if "@" in clean:
        return "email", clean
    # Clean non-digit characters if phone
    digits_only = re.sub(r"[^\d]", "", clean)
    if len(digits_only) >= 7:
        return "phone", digits_only
    return "email", clean

@router.post("/register", response_model=AuthResponse, summary="Register Farmer Account")
async def register(req: RegisterRequest):
    users_col = get_users_collection()
    id_type, id_val = parse_identifier(req.identifier)

    query = {"email": id_val} if id_type == "email" else {"phone": id_val}
    existing = await users_col.find_one(query)
    if existing:
        label = "Email address" if id_type == "email" else "Mobile number"
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"This {label} is already registered. Please sign in instead."
        )

    user_doc = {
        "name": req.name.strip(),
        "password_hash": hash_password(req.password),
        "role": "farmer",
        "taluk": (req.taluk or "gadag").lower().strip(),
        "district": (req.district or "gadag").lower().strip(),
        "farm_size_acres": float(req.farm_size_acres or 5.0),
        "created_at": datetime.now(timezone.utc),
    }

    if id_type == "email":
        user_doc["email"] = id_val
    else:
        user_doc["phone"] = id_val

    result = await users_col.insert_one(user_doc)
    user_doc["_id"] = result.inserted_id

    serialized = serialize_doc(user_doc)
    token = create_access_token({"sub": serialized["id"], "role": serialized["role"], "name": serialized["name"]})

    logger.info(f"New farmer registered: {req.name} ({id_type}: {id_val})")
    return {"access_token": token, "token_type": "bearer", "user": serialized}

@router.post("/login", response_model=AuthResponse, summary="User / Farmer Login")
async def login(req: LoginRequest):
    users_col = get_users_collection()
    id_type, id_val = parse_identifier(req.identifier)

    # Search for user by email OR phone
    query = {"email": id_val} if id_type == "email" else {"phone": id_val}
    user = await users_col.find_one(query)

    if not user:
        # Fallback check both fields in case phone was stored without special formatting
        user = await users_col.find_one({"$or": [{"email": id_val}, {"phone": id_val}]})

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Account not found. Please check your email or phone number, or register."
        )

    if not verify_password(req.password, user.get("password_hash", "")):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect password. Please try again."
        )

    serialized = serialize_doc(user)
    token = create_access_token({"sub": serialized["id"], "role": serialized["role"], "name": serialized["name"]})

    logger.info(f"User login successful: {serialized.get('name')} [role: {serialized.get('role')}]")
    return {"access_token": token, "token_type": "bearer", "user": serialized}

@router.get("/me", summary="Get Current Logged-in User Profile")
async def get_me(current_user: Dict[str, Any] = Depends(get_current_user)):
    return current_user
