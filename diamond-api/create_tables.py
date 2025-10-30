# create_tables.py
# Run this once to create all database tables

from database import engine, Base
from models import Diamond, SearchHistory

def create_tables():
    """
    Creates all tables defined in models.py
    """
    print("Creating database tables...")
    Base.metadata.create_all(bind=engine)
    print("✅ Tables created successfully!")

if __name__ == "__main__":
    create_tables()