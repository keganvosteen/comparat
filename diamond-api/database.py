# database.py
# Handles all database connections

from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# Get the database URL from .env
DATABASE_URL = os.getenv("DATABASE_URL")

# Create database engine
# echo=True prints all SQL queries (helpful for debugging)
engine = create_engine(DATABASE_URL, echo=True)

# Create SessionLocal class
# This is how we'll talk to the database
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base class for our database models
Base = declarative_base()

# Dependency function to get database session
def get_db():
    """
    Creates a database session
    Used in API endpoints to connect to database
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()