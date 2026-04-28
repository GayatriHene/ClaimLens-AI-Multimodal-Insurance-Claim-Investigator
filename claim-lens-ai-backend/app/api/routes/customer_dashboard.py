"""
Customer dashboard endpoints with real DB data integration.
Replaces mock data with actual database queries.
"""

from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, func
from app.db.session import get_db
from app.core.security import get_current_user
from app.models import Customer, Claim, Investigator, Policy, InsuranceCompany, EvidenceFile, AIReport
from app.schemas import ClaimResponse, InvestigatorResponse
from pydantic import BaseModel
from typing import List, Optional, Any
from datetime import datetime

router = APIRouter(prefix="/api/customer", tags=["customer-dashboard"])


class InvestigatorSummary(BaseModel):
    """Investigator summary for claim detail."""
    id: UUID
    investigator_id: str
    full_name: str
    company_name: str
    rating: float
    review_count: int
    years_experience: int
    availability_status: str
    recommended: bool = False

    class Config:
        from_attributes = True


class EvidenceSummary(BaseModel):
    """Evidence file summary."""
    id: UUID
    file_name: str
    evidence_type: str
    uploaded_by: str
    created_at: datetime

    class Config:
        from_attributes = True


class AIReportSummary(BaseModel):
    """AI report summary for claim detail."""
    id: UUID
    status: str
    summary_text: Optional[str] = None
    risk_score: Optional[float] = None
    consistency_score: Optional[float] = None
    flags: Optional[dict] = None
    created_at: datetime

    class Config:
        from_attributes = True


class ClaimDetailResponse(BaseModel):
    """Complete claim detail with investigator, evidence, and AI report."""
    id: UUID
    claim_number: str
    status: str
    claim_type: str
    incident_datetime: datetime
    incident_description: str
    location_address: Optional[str] = None
    location_lat: Optional[float] = None
    location_lng: Optional[float] = None
    evidence_count: int
    evidence: List[EvidenceSummary] = []
    assigned_investigator: Optional[InvestigatorSummary] = None
    ai_report: Optional[AIReportSummary] = None
    submitted_at: Optional[datetime] = None
    processing_started_at: Optional[datetime] = None
    in_review_at: Optional[datetime] = None
    decided_at: Optional[datetime] = None
    decision_reason: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class CustomerDashboard(BaseModel):
    """Customer dashboard with claims summary."""
    customer_id: UUID
    full_name: str
    email: str
    total_claims: int
    claims_submitted: int
    claims_approved: int
    claims_rejected: int
    claims_in_review: int
    recent_claims: List[ClaimDetailResponse]

    class Config:
        from_attributes = True


@router.get("/me", response_model=dict)
async def get_customer_profile(
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get authenticated customer profile with statistics."""
    customer_id = current_user.get("sub")
    print(f"[DEBUG] get_customer_profile: customer_id={customer_id}")
    
    # Get customer
    stmt = select(Customer).where(Customer.id == customer_id)
    result = await db.execute(stmt)
    customer = result.scalar_one_or_none()

    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")

    # Get claim counts
    claims_stmt = select(Claim).where(Claim.customer_id == customer_id)
    claims_result = await db.execute(claims_stmt)
    all_claims = claims_result.scalars().all()

    claims_submitted = sum(1 for c in all_claims if c.status == "submitted")
    claims_approved = sum(1 for c in all_claims if c.status == "approved")
    claims_rejected = sum(1 for c in all_claims if c.status == "rejected")
    claims_in_review = sum(1 for c in all_claims if c.status == "in_review")

    return {
        "customer_id": customer.id,
        "full_name": customer.full_name,
        "email": customer.email,
        "phone_number": customer.phone_number,
        "address": customer.address,
        "date_of_birth": customer.date_of_birth,
        "total_claims": len(all_claims),
        "claims_submitted": claims_submitted,
        "claims_approved": claims_approved,
        "claims_rejected": claims_rejected,
        "claims_in_review": claims_in_review,
        "created_at": customer.created_at,
    }


@router.get("/claims", response_model=List[ClaimDetailResponse])
async def get_customer_claims(
    current_user: dict = Depends(get_current_user),
    status: Optional[str] = Query(None, description="Filter by claim status"),
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: AsyncSession = Depends(get_db),
):
    """Get all claims for authenticated customer with optional status filter."""
    customer_id = current_user.get("sub")
    print(f"[DEBUG] get_customer_claims: customer_id={customer_id}, status={status}")
    
    # Build query with joins
    query = (
        select(Claim)
        .outerjoin(Investigator)
        .outerjoin(Policy)
        .where(Claim.customer_id == customer_id)
    )

    if status:
        query = query.where(Claim.status == status)

    # Order by created_at descending and apply pagination
    query = query.order_by(Claim.created_at.desc()).offset(offset).limit(limit)

    result = await db.execute(query)
    claims = result.scalars().unique().all()
    
    print(f"[DEBUG] Found {len(claims)} claims for customer {customer_id}")

    response = []
    for claim in claims:
        # Get evidence count
        evidence_stmt = select(func.count(EvidenceFile.id)).where(
            EvidenceFile.claim_id == claim.id
        )
        evidence_result = await db.execute(evidence_stmt)
        evidence_count = evidence_result.scalar()

        # Get AI report if exists
        ai_report_stmt = select(AIReport).where(AIReport.claim_id == claim.id)
        ai_report_result = await db.execute(ai_report_stmt)
        ai_report = ai_report_result.scalar_one_or_none()

        # Get assigned investigator
        assigned_investigator = None
        if claim.assigned_investigator_id:
            investigator = claim.assigned_investigator
            assigned_investigator = InvestigatorSummary(
                id=investigator.id,
                investigator_id=investigator.investigator_id,
                full_name=investigator.full_name,
                company_name=investigator.company_name,
                rating=investigator.rating,
                review_count=investigator.review_count,
                years_experience=investigator.years_experience,
                availability_status=investigator.availability_status,
            )

        response.append(
            ClaimDetailResponse(
                id=claim.id,
                claim_number=claim.claim_number,
                status=claim.status,
                claim_type=claim.claim_type,
                incident_datetime=claim.incident_datetime,
                incident_description=claim.incident_description,
                location_address=claim.location_address,
                location_lat=claim.location_lat,
                location_lng=claim.location_lng,
                evidence_count=evidence_count or 0,
                assigned_investigator=assigned_investigator,
                ai_report=AIReportSummary.from_orm(ai_report) if ai_report else None,
                submitted_at=claim.submitted_at,
                processing_started_at=claim.processing_started_at,
                in_review_at=claim.in_review_at,
                decided_at=claim.decided_at,
                decision_reason=claim.decision_reason,
                created_at=claim.created_at,
                updated_at=claim.updated_at,
            )
        )

    return response


@router.get("/claims/{claim_id}", response_model=ClaimDetailResponse)
async def get_customer_claim_detail(
    claim_id: UUID,
    customer_id: UUID = Query(..., description="Customer ID from JWT token"),
    db: AsyncSession = Depends(get_db),
):
    """Get detailed view of a single claim for authenticated customer."""
    # Fetch claim and verify ownership
    stmt = select(Claim).where(
        and_(Claim.id == claim_id, Claim.customer_id == customer_id)
    )
    result = await db.execute(stmt)
    claim = result.scalar_one_or_none()

    if not claim:
        raise HTTPException(
            status_code=404, detail="Claim not found or not owned by customer"
        )

    # Get evidence files
    evidence_stmt = select(EvidenceFile).where(EvidenceFile.claim_id == claim_id)
    evidence_result = await db.execute(evidence_stmt)
    evidence_files = evidence_result.scalars().all()

    # Get AI report
    ai_report_stmt = select(AIReport).where(AIReport.claim_id == claim_id)
    ai_report_result = await db.execute(ai_report_stmt)
    ai_report = ai_report_result.scalar_one_or_none()

    # Get assigned investigator
    assigned_investigator = None
    if claim.assigned_investigator_id:
        investigator = claim.assigned_investigator
        assigned_investigator = InvestigatorSummary(
            id=investigator.id,
            investigator_id=investigator.investigator_id,
            full_name=investigator.full_name,
            company_name=investigator.company_name,
            rating=investigator.rating,
            review_count=investigator.review_count,
            years_experience=investigator.years_experience,
            availability_status=investigator.availability_status,
        )

    return ClaimDetailResponse(
        id=claim.id,
        claim_number=claim.claim_number,
        status=claim.status,
        claim_type=claim.claim_type,
        incident_datetime=claim.incident_datetime,
        incident_description=claim.incident_description,
        location_address=claim.location_address,
        location_lat=claim.location_lat,
        location_lng=claim.location_lng,
        evidence_count=len(evidence_files),
        evidence=[
            EvidenceSummary.from_orm(f) for f in evidence_files
        ],
        assigned_investigator=assigned_investigator,
        ai_report=AIReportSummary.from_orm(ai_report) if ai_report else None,
        submitted_at=claim.submitted_at,
        processing_started_at=claim.processing_started_at,
        in_review_at=claim.in_review_at,
        decided_at=claim.decided_at,
        decision_reason=claim.decision_reason,
        created_at=claim.created_at,
        updated_at=claim.updated_at,
    )


@router.get("/claims/{claim_id}/investigator", response_model=InvestigatorSummary)
async def get_claim_assigned_investigator(
    claim_id: UUID,
    customer_id: UUID = Query(..., description="Customer ID from JWT token"),
    db: AsyncSession = Depends(get_db),
):
    """Get investigator assigned to customer's claim."""
    # Verify claim ownership and get investigator
    claim_stmt = select(Claim).where(
        and_(Claim.id == claim_id, Claim.customer_id == customer_id)
    )
    claim_result = await db.execute(claim_stmt)
    claim = claim_result.scalar_one_or_none()

    if not claim:
        raise HTTPException(
            status_code=404, detail="Claim not found or not owned by customer"
        )

    if not claim.assigned_investigator_id:
        raise HTTPException(status_code=404, detail="No investigator assigned to claim")

    investigator = claim.assigned_investigator

    return InvestigatorSummary(
        id=investigator.id,
        investigator_id=investigator.investigator_id,
        full_name=investigator.full_name,
        company_name=investigator.company_name,
        rating=investigator.rating,
        review_count=investigator.review_count,
        years_experience=investigator.years_experience,
        availability_status=investigator.availability_status,
    )
