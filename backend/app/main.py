from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import time
import logging
from contextlib import asynccontextmanager

from backend.app.core.config import settings
from backend.app.database.connection import SessionLocal, Base, engine
from backend.app.database.init_db import init_db
from backend.app.api import auth, categories, menu, tables, orders, customers, inventory, analytics, website, qr, reservations

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("API")

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Running database seeding on startup
    logger.info("Initializing database and seeding default data...")
    db = SessionLocal()
    try:
        init_db(db)
        logger.info("Database successfully seeded.")
    except Exception as e:
        logger.error(f"Error seeding database: {e}")
    finally:
        db.close()
    yield

app = FastAPI(
    title=settings.APP_NAME,
    description="Backend API for Dal Batti Junction Restaurant Management System",
    version="1.0.0",
    lifespan=lifespan
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, restrict to frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request logger middleware
@app.middleware("http")
async def log_requests(request: Request, call_next):
    start_time = time.time()
    response = await call_next(request)
    process_time = (time.time() - start_time) * 1000
    logger.info(
        f"Path: {request.url.path} | Method: {request.method} | "
        f"Status: {response.status_code} | Process Time: {process_time:.2f}ms"
    )
    return response

# Serve Uploads and QR Codes Static files
app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")
app.mount("/static", StaticFiles(directory=settings.BASE_DIR / "static"), name="static")

# Mount API Routers
app.include_router(auth.router, prefix="/api")
app.include_router(categories.router, prefix="/api")
app.include_router(menu.router, prefix="/api")
app.include_router(tables.router, prefix="/api")
app.include_router(orders.router, prefix="/api")
app.include_router(customers.router, prefix="/api")
app.include_router(inventory.router, prefix="/api")
app.include_router(analytics.router, prefix="/api")
app.include_router(website.router, prefix="/api")
app.include_router(qr.router, prefix="/api")
app.include_router(reservations.router, prefix="/api")

@app.get("/")
def read_root():
    return {"message": f"Welcome to {settings.APP_NAME} API. Visit /docs for Swagger documentation."}
