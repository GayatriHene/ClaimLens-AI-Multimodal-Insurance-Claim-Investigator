"""Debug endpoints for troubleshooting."""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.db.session import get_db
from app.core.security import get_current_user
from app.models import Claim, Customer

router = APIRouter(prefix="/api/debug", tags=["debug"])


@router.get("/my-id")
async def debug_my_id(current_user: dict = Depends(get_current_user)):
    """Debug endpoint to verify JWT extraction and user identity.
    
    Returns the current user ID extracted from JWT token.
    """
    return {
        "status": "success",
        "current_user_id": current_user.get("sub"),
        "user_type": current_user.get("user_type", "customer"),
        "message": "JWT successfully extracted from Authorization header",
    }


@router.get("/claims-count")
async def debug_claims_count(
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Debug endpoint to show how many claims exist for current user."""
    customer_id = current_user.get("sub")
    
    # Count total claims
    count_query = select(func.count(Claim.id)).where(Claim.customer_id == customer_id)
    result = await db.execute(count_query)
    count = result.scalar() or 0
    
    print(f"[DEBUG] Customer {customer_id[:8]}... has {count} claims")
    
    return {
        "status": "success",
        "customer_id": customer_id,
        "claims_count": count,
    }


@router.get("/my-claims")
async def debug_my_claims(
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Debug endpoint to show all claims for current user."""
    customer_id = current_user.get("sub")
    
    # Get all claims
    claims_query = select(Claim).where(Claim.customer_id == customer_id)
    result = await db.execute(claims_query)
    claims = result.scalars().all()
    
    print(f"[DEBUG] Retrieved {len(claims)} claims for customer {customer_id[:8]}...")
    
    return {
        "status": "success",
        "customer_id": customer_id,
        "claims_count": len(claims),
        "claims": [
            {
                "id": str(claim.id),
                "claim_number": claim.claim_number,
                "status": claim.status,
                "claim_type": claim.claim_type,
                "incident_description": claim.incident_description,
                "created_at": claim.created_at.isoformat() if claim.created_at else None,
            }
            for claim in claims
        ],
    }
