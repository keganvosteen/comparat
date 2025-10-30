# validators.py
# Strict input validation to prevent bad data

from pydantic import BaseModel, Field, validator
from typing import Literal

class DiamondRequest(BaseModel):
    """
    Validated diamond request with strict constraints
    """
    carat: float = Field(
        ..., 
        gt=0.01, 
        le=20.0,
        description="Diamond weight in carats (0.01 to 20.0)"
    )
    cut: Literal["Fair", "Good", "Very Good", "Ideal", "Super Ideal"]
    clarity: Literal["SI2", "SI1", "VS2", "VS1", "VVS2", "VVS1", "IF", "FL"]
    color: Literal["J", "I", "H", "G", "F", "E", "D"]
    shape: Literal[
        "Round", "Oval", "Emerald", "Cushion", "Elongated Cushion",
        "Pear", "Radiant", "Princess", "Marquise", "Asscher", "Heart"
    ]
    certification: Literal["GIA", "IGI", "AGS", "EGL"]
    condition: Literal["New", "Used"]
    type: Literal["Natural", "Lab Grown"]
    
    @validator('carat')
    def validate_carat(cls, v):
        """Ensure carat is reasonable and rounded"""
        if v < 0.01:
            raise ValueError('Carat must be at least 0.01')
        if v > 20.0:
            raise ValueError('Carat cannot exceed 20.0')
        return round(v, 2)  # Round to 2 decimal places
    
    class Config:
        json_schema_extra = {
            "example": {
                "carat": 1.5,
                "cut": "Ideal",
                "clarity": "VS1",
                "color": "G",
                "shape": "Round",
                "certification": "GIA",
                "condition": "New",
                "type": "Natural"
            }
        }


class PriceEstimate(BaseModel):
    """Response model for price estimates"""
    low_price: int
    mid_price: int
    high_price: int
    carat: float
    cut: str
    clarity: str
    color: str
    shape: str
    comparable_count: int
    confidence_score: float = Field(
        ...,
        ge=0.0,
        le=1.0,
        description="Confidence in estimate (0-1)"
    )
    
    class Config:
        json_schema_extra = {
            "example": {
                "low_price": 6800,
                "mid_price": 8000,
                "high_price": 10000,
                "carat": 1.5,
                "cut": "Ideal",
                "clarity": "VS1",
                "color": "G",
                "shape": "Round",
                "comparable_count": 5,
                "confidence_score": 0.85
            }
        }


class DiamondResponse(BaseModel):
    """Response model for diamond listings"""
    id: int
    carat: float
    cut: str
    clarity: str
    color: str
    shape: str
    price: float
    retailer: str = None
    
    class Config:
        from_attributes = True