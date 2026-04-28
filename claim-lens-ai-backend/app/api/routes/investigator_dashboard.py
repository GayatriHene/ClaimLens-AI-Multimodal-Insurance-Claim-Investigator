"""
Investigator endpoints with company filtering and real-time data.
"""

from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, func
from app.db.session import get_db
from app.models import Investigator, Claim, Policy, InsuranceCompany
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

router = APIRouter(prefix="/api/investigator", tags=["investigator-dashboard"])


class InvestigatorDetailResponse(BaseModel):
    """Investigator profile with statistics."""
    id: UUID
    investigator_id: str
    full_name: str
    email: str
    phone_number: str
    company_name: str
    rating: float
    review_count: int
    years_experience: int
    daily_capacity: int
    availability_status: str
    assigned_claims_count: int
    pending_claims_count: int
    created_at: datetime

    class Config:
        from_attributes = True


class ClaimAssignmentSummary(BaseModel):
    """Summary of claim assigned to investigator."""
    id: UUID
    claim_number: str
    customer_name: str
    claim_type: str
    status: str
    incident_datetime: datetime
    assigned_at: Optional[datetime] = None
    created_at: datetime

    class Config:
        from_attributes = True


class InvestigatorAssignedClaimsResponse(BaseModel):
    """List of assigned claims for investigator."""
    investigator_id: UUID
    total_assigned: int
    pending: int
    approved: int
    rejected: int
    claims: List[ClaimAssignmentSummary]

    class Config:
        from_attributes = True


@router.get("/me", response_model=InvestigatorDetailResponse)
async def get_investigator_profile(
    investigator_id: UUID = Query(..., description="Investigator ID from JWT token"),
    db: AsyncSession = Depends(get_db),
):
    """Get authenticated investigator profile with statistics."""
    stmt = select(Investigator).where(Investigator.id == investigator_id)
    result = await db.execute(stmt)
    investigator = result.scalar_one_or_none()

    if not investigator:
        raise HTTPException(status_code=404, detail="Investigator not found")

    # Get claim statistics
    claims_stmt = select(Claim).where(Claim.assigned_investigator_id == investigator_id)
    claims_result = await db.execute(claims_stmt)
    all_claims = claims_result.scalars().all()

    assigned_count = len(all_claims)
    pending_count = sum(
        1 for c in all_claims if c.status in ["submitted", "processing", "in_review"]
    )
    approved_count = sum(1 for c in all_claims if c.status == "approved")
    rejected_count = sum(1 for c in all_claims if c.status == "rejected")

    return InvestigatorDetailResponse(
        id=investigator.id,
        investigator_id=investigator.investigator_id,
        full_name=investigator.full_name,
        email=investigator.email,
        phone_number=investigator.phone_number,
        company_name=investigator.company_name,
        rating=investigator.rating,
        review_count=investigator.review_count,
        years_experience=investigator.years_experience,
        daily_capacity=investigator.daily_capacity,
        availability_status=investigator.availability_status,
        assigned_claims_count=assigned_count,
        pending_claims_count=pending_count,
        created_at=investigator.created_at,
    )


@router.get("/claims/assigned", response_model=InvestigatorAssignedClaimsResponse)
async def get_investigator_assigned_claims(
    investigator_id: UUID = Query(..., description="Investigator ID from JWT token"),
    status: Optional[str] = Query(None, description="Filter by claim status"),
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: AsyncSession = Depends(get_db),
):
    """Get all claims assigned to investigator with optional status filter."""
    # Verify investigator exists
    inv_stmt = select(Investigator).where(Investigator.id == investigator_id)
    inv_result = await db.execute(inv_stmt)
    if not inv_result.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Investigator not found")

    # Build claims query
    query = (
        select(Claim)
        .where(Claim.assigned_investigator_id == investigator_id)
        .order_by(Claim.created_at.desc())
    )

    if status:
        query = query.where(Claim.status == status)

    query = query.offset(offset).limit(limit)
    result = await db.execute(query)
    claims = result.scalars().all()

    # Get statistics
    stats_query = select(Claim).where(
        Claim.assigned_investigator_id == investigator_id
    )
    stats_result = await db.execute(stats_query)
    all_claims = stats_result.scalars().all()

    total_assigned = len(all_claims)
    pending = sum(
        1 for c in all_claims if c.status in ["submitted", "processing", "in_review"]
    )
    approved = sum(1 for c in all_claims if c.status == "approved")
    rejected = sum(1 for c in all_claims if c.status == "rejected")

    claims_list = []
    for claim in claims:
        claims_list.append(
            ClaimAssignmentSummary(
                id=claim.id,
                claim_number=claim.claim_number,
                customer_name=claim.customer.full_name if claim.customer else "Unknown",
                claim_type=claim.claim_type,
                status=claim.status,
                incident_datetime=claim.incident_datetime,
                created_at=claim.created_at,
            )
        )

    return InvestigatorAssignedClaimsResponse(
        investigator_id=investigator_id,
        total_assigned=total_assigned,
        pending=pending,
        approved=approved,
        rejected=rejected,
        claims=claims_list,
    )


@router.get("/claims/{claim_id}", response_model=dict)
async def get_investigator_claim_detail(
    claim_id: UUID,
    investigator_id: UUID = Query(..., description="Investigator ID from JWT token"),
    db: AsyncSession = Depends(get_db),
):
    """Get detailed claim view for assigned investigator."""
    # Verify investigator is assigned to this claim
    stmt = select(Claim).where(
        and_(
            Claim.id == claim_id,
            Claim.assigned_investigator_id == investigator_id,
        )
    )
    result = await db.execute(stmt)
    claim = result.scalar_one_or_none()

    if not claim:
        raise HTTPException(
            status_code=404,
            detail="Claim not found or not assigned to investigator",
        )

    return {
        "id": claim.id,
        "claim_number": claim.claim_number,
        "customer_id": claim.customer_id,
        "customer_name": claim.customer.full_name,
        "customer_email": claim.customer.email,
        "status": claim.status,
        "claim_type": claim.claim_type,
        "incident_datetime": claim.incident_datetime,
        "incident_description": claim.incident_description,
        "location_address": claim.location_address,
        "location_lat": claim.location_lat,
        "location_lng": claim.location_lng,
        "decision_reason": claim.decision_reason,
        "submitted_at": claim.submitted_at,
        "processing_started_at": claim.processing_started_at,
        "in_review_at": claim.in_review_at,
        "decided_at": claim.decided_at,
        "created_at": claim.created_at,
        "updated_at": claim.updated_at,
    }
