import os
from pathlib import Path
from pydantic_settings import BaseSettings
from pydantic import Field

BASE_DIR = Path(__file__).resolve().parent.parent.parent

class Settings(BaseSettings):
    # App General Settings
    APP_NAME: str = "Dal Batti Junction"
    APP_ENV: str = "development"
    BASE_DIR: Path = BASE_DIR
    
    # DB switching options
    USE_PRODUCTION_DB: bool = False
    SQLITE_DB: str = "restaurant.db"
    SQLITE_CLOUD_URL: str = "sqlitecloud://username:password@host.sqlite.cloud:8860/restaurant"
    
    # JWT Auth Settings
    SECRET_KEY: str = Field(default="super_secret_jwt_signing_key_for_dal_batti_junction_12345", env="SECRET_KEY")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    REFRESH_TOKEN_EXPIRE_MINUTES: int = 1440  # 24 hours
    
    # Upload and static file paths
    UPLOAD_DIR: str = str(BASE_DIR / "uploads")
    QR_DIR: str = str(BASE_DIR / "static" / "qr")
    
    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        case_sensitive = True

    @property
    def DATABASE_URL(self) -> str:
        if self.USE_PRODUCTION_DB:
            # SQLite Cloud URL
            return self.SQLITE_CLOUD_URL
        else:
            # Local SQLite database
            db_path = BASE_DIR / self.SQLITE_DB
            return f"sqlite:///{db_path}"

settings = Settings()

# Ensure directories exist
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
os.makedirs(settings.QR_DIR, exist_ok=True)
