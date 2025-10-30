# main.py
# Your first API file

from fastapi import FastAPI
import uvicorn

# Create the app
app = FastAPI(
    title="Diamond Price API",
    description="API for diamond price benchmarking",
    version="1.0.0"
)

# Simple test endpoint
@app.get("/")
def read_root():
    """
    Homepage - test if API is working
    """
    return {
        "message": "Welcome to Diamond Price API",
        "status": "running",
        "version": "1.0.0"
    }

# Health check
@app.get("/health")
def health_check():
    """
    Check if the API is healthy
    """
    return {"status": "healthy"}

# Run the server
if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)