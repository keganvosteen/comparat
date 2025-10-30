# main_production.py
# Production-ready API with security, validation, and error handling

from fastapi import FastAPI, HTTPException, Depends, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime
import uvicorn

# Our modules
from database import get_db
from models import Diamond, SearchHistory
from validators import DiamondRequest, PriceEstimate, DiamondResponse
from config import settings
from logger import setup_logger
from rate_limiter import limiter
from slowapi.errors import RateLimitExceeded

# Setup logger
logger = setup_logger(__name__)

# Create FastAPI app
app = FastAPI(
    title=settings.API_TITLE,
    description=settings.API_DESCRIPTION,
    version=settings.API_VERSION,
    docs_url="/api/docs" if settings.ENABLE_DOCS else None,
    redoc_url="/api/redoc" if settings.ENABLE_DOCS else None
)

# Add rate limiter to app
app.state.limiter = limiter

# Rate limit exceeded handler
@app.exception_handler(RateLimitExceeded)
async def rate_limit_handler(request: Request, exc: RateLimitExceeded):
    logger.warning(f"Rate limit exceeded for IP: {request.client.host}")
    return JSONResponse(
        status_code=429,
        content={
            "error": "Too many requests",
            "message": "You've made too many requests. Please try again later."
        }
    )

# Global exception handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled exception: {str(exc)}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={
            "error": "Internal server error",
            "message": "An unexpected error occurred. Please try again later."
        }
    )

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Startup event
@app.on_event("startup")
async def startup_event():
    logger.info("=" * 50)
    logger.info(f"Starting {settings.API_TITLE} v{settings.API_VERSION}")
    logger.info(f"Docs available at: /api/docs")
    logger.info("=" * 50)

# Shutdown event
@app.on_event("shutdown")
async def shutdown_event():
    logger.info(f"Shutting down {settings.API_TITLE}")

# Root endpoint
@app.get("/")
@limiter.limit("100/minute")
async def root(request: Request):
    """API root - returns basic info"""
    logger.info("Root endpoint accessed")
    return {
        "name": settings.API_TITLE,
        "version": settings.API_VERSION,
        "status": "operational",
        "docs": "/api/docs",
        "endpoints": {
            "health": "/health",
            "estimate": "/api/estimate",
            "comparables": "/api/comparables",
            "stats": "/api/stats"
        }
    }

# Health check endpoint
@app.get("/health")
@limiter.limit("1000/minute")
async def health_check(request: Request, db: Session = Depends(get_db)):
    """Health check - verifies API and database are operational"""
    try:
        diamond_count = db.query(Diamond).count()
        search_count = db.query(SearchHistory).count()
        
        logger.info("Health check passed")
        return {
            "status": "healthy",
            "database": "connected",
            "diamonds": diamond_count,
            "searches": search_count,
            "timestamp": datetime.utcnow().isoformat()
        }
    except Exception as e:
        logger.error(f"Health check failed: {str(e)}")
        return {
            "status": "unhealthy",
            "database": "disconnected",
            "error": str(e),
            "timestamp": datetime.utcnow().isoformat()
        }

# Price estimation endpoint
@app.post("/api/estimate", response_model=PriceEstimate)
@limiter.limit("30/minute")
async def estimate_price(
    request: Request,
    diamond: DiamondRequest,
    db: Session = Depends(get_db)
):
    """
    Estimate diamond price with validation and error handling
    Rate limited to 30 requests per minute per IP address
    """
    try:
        logger.info(f"Price estimate request: {diamond.carat}ct {diamond.cut} {diamond.shape}")
        
        # Price calculation
        base_price = 5000
        
        cut_multipliers = {
            'Fair': 0.7, 'Good': 0.85, 'Very Good': 1.0,
            'Ideal': 1.15, 'Super Ideal': 1.2
        }
        clarity_multipliers = {
            'SI2': 0.7, 'SI1': 0.85, 'VS2': 1.0, 'VS1': 1.1,
            'VVS2': 1.2, 'VVS1': 1.3, 'IF': 1.4, 'FL': 1.5
        }
        color_multipliers = {
            'J': 0.8, 'I': 0.9, 'H': 1.0, 'G': 1.1,
            'F': 1.2, 'E': 1.25, 'D': 1.3
        }
        shape_multipliers = {
            'Round': 1.2, 'Oval': 1.05, 'Emerald': 0.9, 'Cushion': 0.95,
            'Elongated Cushion': 0.95, 'Pear': 0.95, 'Radiant': 0.95,
            'Princess': 1.0, 'Marquise': 0.9, 'Asscher': 0.95, 'Heart': 0.85
        }
        condition_multipliers = {'New': 1.0, 'Used': 0.75}
        type_multipliers = {'Natural': 1.0, 'Lab Grown': 0.6}
        
        # Calculate factors
        carat_factor = diamond.carat ** 1.5
        cut_factor = cut_multipliers[diamond.cut]
        clarity_factor = clarity_multipliers[diamond.clarity]
        color_factor = color_multipliers[diamond.color]
        shape_factor = shape_multipliers[diamond.shape]
        condition_factor = condition_multipliers[diamond.condition]
        type_factor = type_multipliers[diamond.type]
        
        # Calculate prices
        mid_price = (base_price * carat_factor * cut_factor * 
                    clarity_factor * color_factor * shape_factor * 
                    condition_factor * type_factor)
        
        low_price = mid_price * 0.85
        high_price = mid_price * 1.25
        
        # Find similar diamonds in database
        carat_min = diamond.carat * 0.8
        carat_max = diamond.carat * 1.2
        
        similar_diamonds = db.query(Diamond).filter(
            Diamond.carat >= carat_min,
            Diamond.carat <= carat_max,
            Diamond.cut == diamond.cut,
            Diamond.color == diamond.color,
            Diamond.shape == diamond.shape
        ).limit(10).all()
        
        comparable_count = len(similar_diamonds)
        
        # Calculate confidence score (0-1 based on comparable count)
        confidence_score = min(comparable_count / 10.0, 1.0)
        
        # Save search to database
        search_record = SearchHistory(
            carat=diamond.carat,
            cut=diamond.cut,
            clarity=diamond.clarity,
            color=diamond.color,
            shape=diamond.shape,
            certification=diamond.certification,
            condition=diamond.condition,
            type=diamond.type,
            estimated_price=mid_price,
            search_timestamp=datetime.utcnow()
        )
        db.add(search_record)
        db.commit()
        
        logger.info(f"Estimate completed: ${int(mid_price):,} (confidence: {confidence_score:.2f})")
        
        return PriceEstimate(
            low_price=int(low_price),
            mid_price=int(mid_price),
            high_price=int(high_price),
            carat=diamond.carat,
            cut=diamond.cut,
            clarity=diamond.clarity,
            color=diamond.color,
            shape=diamond.shape,
            comparable_count=comparable_count,
            confidence_score=round(confidence_score, 2)
        )
        
    except Exception as e:
        logger.error(f"Error in estimate_price: {str(e)}", exc_info=True)
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Failed to calculate price estimate. Please try again."
        )

# Get comparable diamonds
@app.get("/api/comparables", response_model=List[DiamondResponse])
@limiter.limit("60/minute")
async def get_comparables(
    request: Request,
    carat: float,
    cut: str,
    color: str,
    shape: str,
    limit: int = 5,
    db: Session = Depends(get_db)
):
    """
    Get comparable diamond listings from database
    """
    try:
        # Validate limit
        if limit < 1 or limit > 20:
            raise HTTPException(status_code=400, detail="Limit must be between 1 and 20")
        
        # Search for comparables
        carat_min = carat * 0.8
        carat_max = carat * 1.2
        
        comparables = db.query(Diamond).filter(
            Diamond.carat >= carat_min,
            Diamond.carat <= carat_max,
            Diamond.cut == cut,
            Diamond.color == color,
            Diamond.shape == shape
        ).limit(limit).all()
        
        logger.info(f"Found {len(comparables)} comparable diamonds")
        return comparables
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_comparables: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=500,
            detail="Failed to retrieve comparable diamonds"
        )

# Get statistics
@app.get("/api/stats")
@limiter.limit("60/minute")
async def get_stats(request: Request, db: Session = Depends(get_db)):
    """
    Get database and usage statistics
    """
    try:
        total_diamonds = db.query(Diamond).count()
        total_searches = db.query(SearchHistory).count()
        
        # Get most popular shapes
        from sqlalchemy import func
        popular_shapes = db.query(
            SearchHistory.shape,
            func.count(SearchHistory.shape).label('count')
        ).group_by(SearchHistory.shape).order_by(func.count(SearchHistory.shape).desc()).limit(5).all()
        
        return {
            "total_diamonds": total_diamonds,
            "total_searches": total_searches,
            "most_searched_shapes": [{"shape": shape, "count": count} for shape, count in popular_shapes],
            "timestamp": datetime.utcnow().isoformat()
        }
        
    except Exception as e:
        logger.error(f"Error in get_stats: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=500,
            detail="Failed to retrieve statistics"
        )

if __name__ == "__main__":
    logger.info("Starting production server...")
    uvicorn.run(
        app,
        host="0.0.0.0",
        port=8000,
        log_level="info"
    )