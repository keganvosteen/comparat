# models.py
# Defines database tables

from sqlalchemy import Column, Integer, String, Float, DateTime
from database import Base
from datetime import datetime

class Diamond(Base):
    """
    Represents a diamond listing in the database
    """
    __tablename__ = "diamonds"
    
    # Primary key
    id = Column(Integer, primary_key=True, index=True)
    
    # Diamond attributes
    carat = Column(Float, nullable=False, index=True)
    cut = Column(String, nullable=False, index=True)
    clarity = Column(String, nullable=False, index=True)
    color = Column(String, nullable=False, index=True)
    shape = Column(String, nullable=False, index=True)
    certification = Column(String, nullable=False)
    condition = Column(String, nullable=False)
    type = Column(String, nullable=False)  # Natural or Lab Grown
    
    # Price
    price = Column(Float, nullable=False, index=True)
    
    # Source
    retailer = Column(String, nullable=True)
    source_url = Column(String, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def __repr__(self):
        return f"<Diamond(id={self.id}, carat={self.carat}, price=${self.price})>"


class SearchHistory(Base):
    """
    Stores every search users make
    """
    __tablename__ = "search_history"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # Search parameters
    carat = Column(Float)
    cut = Column(String)
    clarity = Column(String)
    color = Column(String)
    shape = Column(String)
    certification = Column(String)
    condition = Column(String)
    type = Column(String)
    
    # Result
    estimated_price = Column(Float)
    
    # Metadata
    search_timestamp = Column(DateTime, default=datetime.utcnow)
    
    def __repr__(self):
        return f"<Search(id={self.id}, carat={self.carat}, price=${self.estimated_price})>"