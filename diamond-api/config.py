# config.py
# Centralized configuration for the application

from pydantic_settings import BaseSettings
from pydantic import ConfigDict
from typing import List

class Settings(BaseSettings):
    """
    Application settings loaded from environment variables
    """
    model_config = ConfigDict(
        env_file=".env",
        case_sensitive=True,
        extra='ignore'  # Ignore extra fields in .env
    )
    
    # Database
    DATABASE_URL: str = "postgresql://postgres:compare%20those%20carats@localhost:5432/diamond_db"
    
    # API Info
    API_TITLE: str = "Diamond Price API"
    API_VERSION: str = "1.0.0"
    API_DESCRIPTION: str = "Production API for diamond price benchmarking"
    
    # Security
    SECRET_KEY: str = "your-secret-key-change-in-production"
    
    # CORS - allowed origins (hardcoded for now)
    @property
    def ALLOWED_ORIGINS(self) -> List[str]:
        return [
            "http://localhost:3000",
            "http://localhost:3001",
            "http://127.0.0.1:3000",
            "http://127.0.0.1:3001"
        ]
    
    # Performance
    ENABLE_DOCS: bool = True  # Set to False in production for security

# Create a singleton instance
settings = Settings()