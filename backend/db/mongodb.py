"""
FertiOpt-AI MongoDB Atlas Database Client
Handles connection pooling, collection access, and initial database setup/seeding.
"""
import os
import logging
from typing import Optional, Dict, Any
from datetime import datetime, timezone
import bcrypt
from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase, AsyncIOMotorCollection

# Load environment variables
load_dotenv()

logger = logging.getLogger("fertiopt.db")

MONGODB_URI = os.getenv("MONGODB_URI")
DATABASE_NAME = os.getenv("DATABASE_NAME", "fertiopt_db")

class MongoDBManager:
    client: Optional[AsyncIOMotorClient] = None
    db: Optional[AsyncIOMotorDatabase] = None

db_manager = MongoDBManager()

def get_client() -> AsyncIOMotorClient:
    if db_manager.client is None:
        if not MONGODB_URI:
            raise RuntimeError("MONGODB_URI is not set. Please define it in your .env file.")
        db_manager.client = AsyncIOMotorClient(
            MONGODB_URI,
            serverSelectionTimeoutMS=5000,
            maxPoolSize=20,
            minPoolSize=2,
        )
    return db_manager.client

def get_database() -> AsyncIOMotorDatabase:
    if db_manager.db is None:
        client = get_client()
        db_manager.db = client[DATABASE_NAME]
    return db_manager.db

def get_users_collection() -> AsyncIOMotorCollection:
    return get_database()["users"]

def get_crops_collection() -> AsyncIOMotorCollection:
    return get_database()["crop_records"]

def serialize_doc(doc: Optional[Dict[str, Any]]) -> Optional[Dict[str, Any]]:
    """Converts MongoDB BSON ObjectId to string and formats dates for clean JSON serialization."""
    if not doc:
        return None
    d = dict(doc)
    if "_id" in d:
        d["id"] = str(d.pop("_id"))
    # Format datetimes if present
    for k, v in d.items():
        if isinstance(v, datetime):
            d[k] = v.isoformat()
    # Strip hashed passwords before returning
    if "password_hash" in d:
        d.pop("password_hash", None)
    return d

def hash_initial_password(plain_password: str) -> str:
    pwd_bytes = plain_password.encode("utf-8")
    salt = bcrypt.gensalt(rounds=12)
    return bcrypt.hashpw(pwd_bytes, salt).decode("utf-8")

async def init_db():
    """Initializes collections, creates indexes, and seeds both admin accounts."""
    try:
        logger.info(f"Connecting to MongoDB Atlas [{DATABASE_NAME}]...")
        db = get_database()
        users_col = db["users"]
        crops_col = db["crop_records"]

        # Ensure partial unique indexes (allows omitting either email or phone without null collisions)
        try:
            try:
                await users_col.drop_index("email_1")
            except Exception:
                pass
            try:
                await users_col.drop_index("phone_1")
            except Exception:
                pass

            await users_col.create_index(
                "email",
                unique=True,
                partialFilterExpression={"email": {"$type": "string"}}
            )
            await users_col.create_index(
                "phone",
                unique=True,
                partialFilterExpression={"phone": {"$type": "string"}}
            )
            await crops_col.create_index("farmer_id")
            await crops_col.create_index("taluk")
            await crops_col.create_index("crop_name")
            await crops_col.create_index("created_at")
        except Exception as e:
            logger.warning(f"Index creation note: {e}")

        # Seed admin accounts from environment variables (without overwriting existing passwords)
        seed_admins = [
            {
                "name": "FertiOpt Admin",
                "email": os.getenv("ADMIN1_EMAIL"),
                "password": os.getenv("ADMIN1_PASSWORD"),
                "phone": "9900000001",
                "farm_size_acres": 0.0,
            },
            {
                "name": "Rahul Patted (Lead Admin)",
                "email": os.getenv("ADMIN2_EMAIL"),
                "password": os.getenv("ADMIN2_PASSWORD"),
                "phone": "9900000002",
                "farm_size_acres": 5.0,
            },
        ]

        for admin_cfg in seed_admins:
            email = admin_cfg["email"]
            password = admin_cfg["password"]
            if not email or not password:
                logger.warning(f"Skipping seed for '{admin_cfg['name']}' (email/password not set in .env).")
                continue

            existing = await users_col.find_one({"email": email})
            if not existing:
                await users_col.insert_one({
                    "name": admin_cfg["name"],
                    "email": email,
                    "phone": admin_cfg["phone"],
                    "password_hash": hash_initial_password(password),
                    "role": "admin",
                    "taluk": "gadag",
                    "district": "gadag",
                    "farm_size_acres": admin_cfg["farm_size_acres"],
                    "created_at": datetime.now(timezone.utc),
                })
                logger.info(f"Admin ({email}) created successfully.")
            elif existing.get("role") != "admin":
                await users_col.update_one(
                    {"email": email},
                    {"$set": {"role": "admin"}}
                )

        logger.info("MongoDB Atlas initialized and Admin accounts ready.")
    except Exception as e:
        logger.error(f"Failed to initialize MongoDB Atlas: {e}", exc_info=True)

async def close_db():
    if db_manager.client:
        db_manager.client.close()
        logger.info("MongoDB Atlas connection closed.")
