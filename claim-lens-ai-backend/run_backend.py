#!/usr/bin/env python
"""Run the ClaimLens AI backend server."""

import sys
import os

# Add the backend directory to the path
sys.path.insert(0, os.path.dirname(__file__))

if __name__ == "__main__":
    import uvicorn
    
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=False,
        log_level="info",
    )
