"""
FertiOpt-AI FastAPI Server
backend/api/server.py

Start with:
    uvicorn backend.api.server:app --reload --port 8000
"""
import os
import logging
from contextlib import asynccontextmanager
import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()

from backend.api.routes import router as pipeline_router
from backend.auth.routes import router as auth_router
from backend.farmers.routes import router as farmer_router
from backend.admin.routes import router as admin_router
from backend.db.mongodb import init_db, close_db

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s  %(name)s  %(levelname)s  %(message)s",
)
logger = logging.getLogger("fertiopt.server")

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Connect to MongoDB Atlas & seed accounts
    logger.info("Initializing FertiOpt-AI Services and MongoDB Atlas...")
    await init_db()
    yield
    # Shutdown
    logger.info("Shutting down FertiOpt-AI Services...")
    await close_db()

app = FastAPI(
    title="FertiOpt-AI",
    description="15-Stage Smart Farming Decision Pipeline & MongoDB Cloud Database API",
    version="2.1.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# ─── CORS (allow Vite dev server + configured origins from .env) ──────────────
_default_origins = "http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173,http://127.0.0.1:3000"
CORS_ORIGINS = [
    origin.strip()
    for origin in os.getenv("CORS_ORIGINS", _default_origins).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(pipeline_router)
app.include_router(auth_router)
app.include_router(farmer_router)
app.include_router(admin_router)

@app.get("/", include_in_schema=False)
async def root():
    return {
        "service": "FertiOpt-AI Backend",
        "version": "2.1.0",
        "database": "MongoDB Atlas Connected",
        "docs": "/docs",
        "health": "/api/v1/health",
        "auth": "/api/v1/auth",
        "farmer": "/api/v1/farmer/crops",
        "admin": "/api/v1/admin",
        "pipeline": "/api/v1/analyze",
    }

if __name__ == "__main__":
    uvicorn.run("backend.api.server:app", host="0.0.0.0", port=8000, reload=True)
