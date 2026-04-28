"""
Investigator selection endpoints - filtering by insurance company.
Shows investigators available for customer's insurance company.
"""

from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_
from app.db.session import get_db
from app.models import Investigator, Policy, InsuranceCompany
from pydantic import BaseModel
from typing import List
from enum import Enum

router = APIRouter(prefix="/api", tags=["investigator-selection"])


class InvestigatorSelectResponse(BaseModel):
    """Investigator for selection UI."""
    id: UUID
    investigator_id: str
    full_name: str
    company_name: str
    rating: float
    review_count: int
    years_experience: int
    daily_capacity: int
    availability_status: str

    class Config:
        from_attributes = True


class SortBy(str, Enum):
    """Sorting options for investigator list."""
    RATING = "rating"
    EXPERIENCE = "experience"
    CAPACITY = "capacity"
    NEWEST = "newest"


@router.get("/companies/{company_id}/investigators", response_model=List[InvestigatorSelectResponse])
async def get_company_investigators(
    company_id: UUID,
    sort: SortBy = Query(SortBy.RATING, description="Sort by rating, experience, capacity, or newest"),
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: AsyncSession = Depends(get_db),
):
    """
    Get all investigators for a specific insurance company.
    Used when customer selects investigator during claim creation.
    """
    # Verify company exists
    company_stmt = select(InsuranceCompany).where(InsuranceCompany.id == company_id)
    company_result = await db.execute(company_stmt)
    company = company_result.scalar_one_or_none()

    if not company:
        raise HTTPException(status_code=404, detail="Insurance company not found")

    # Get investigators for this company
    query = select(Investigator).where(
        Investigator.company_name == company.name
    )

    # Apply sorting
    if sort == SortBy.RATING:
        query = query.order_by(Investigator.rating.desc())
    elif sort == SortBy.EXPERIENCE:
        query = query.order_by(Investigator.years_experience.desc())
    elif sort == SortBy.CAPACITY:
        query = query.order_by(Investigator.daily_capacity.desc())
    elif sort == SortBy.NEWEST:
        query = query.order_by(Investigator.created_at.desc())
    else:
        query = query.order_by(Investigator.rating.desc())

    query = query.offset(offset).limit(limit)
    result = await db.execute(query)
    investigators = result.scalars().all()

    return [
        InvestigatorSelectResponse.from_orm(inv) for inv in investigators
    ]


@router.get("/policies/{policy_id}/recommended-investigator", response_model=dict)
async def get_recommended_investigator_for_policy(
    policy_id: UUID,
    customer_id: UUID = Query(..., description="Customer ID from JWT token"),
    db: AsyncSession = Depends(get_db),
):
    """
    Get recommended investigator for a customer's policy.
    
    Priority:
    1. If policy has created_by_investigator_id → return that investigator
    2. Otherwise → return top-rated investigator from policy's insurance company
    """
    # Get policy and verify ownership
    policy_stmt = select(Policy).where(
        and_(Policy.id == policy_id, Policy.customer_id == customer_id)
    )
    policy_result = await db.execute(policy_stmt)
    policy = policy_result.scalar_one_or_none()

    if not policy:
        raise HTTPException(
            status_code=404, detail="Policy not found or not owned by customer"
        )

    # Check if policy has created_by_investigator_id
    if policy.created_by_investigator_id:
        inv_stmt = select(Investigator).where(
            Investigator.id == policy.created_by_investigator_id
        )
        inv_result = await db.execute(inv_stmt)
        investigator = inv_result.scalar_one_or_none()

        if investigator:
            return {
                "id": investigator.id,
                "investigator_id": investigator.investigator_id,
                "full_name": investigator.full_name,
                "company_name": investigator.company_name,
                "rating": investigator.rating,
                "review_count": investigator.review_count,
                "years_experience": investigator.years_experience,
                "daily_capacity": investigator.daily_capacity,
                "availability_status": investigator.availability_status,
                "recommended_reason": "Opened your policy",
            }

    # Otherwise get top-rated from company
    company_stmt = select(InsuranceCompany).where(
        InsuranceCompany.id == policy.insurance_company_id
    )
    company_result = await db.execute(company_stmt)
    company = company_result.scalar_one_or_none()

    if not company:
        raise HTTPException(status_code=404, detail="Insurance company not found")

    # Get top-rated investigator from this company
    top_inv_stmt = (
        select(Investigator)
        .where(Investigator.company_name == company.name)
        .order_by(Investigator.rating.desc())
        .limit(1)
    )
    top_inv_result = await db.execute(top_inv_stmt)
    top_investigator = top_inv_result.scalar_one_or_none()

    if not top_investigator:
        return {
            "message": "No investigators available for this company",
            "company_id": company_id,
        }

    return {
        "id": top_investigator.id,
        "investigator_id": top_investigator.investigator_id,
        "full_name": top_investigator.full_name,
        "company_name": top_investigator.company_name,
        "rating": top_investigator.rating,
        "review_count": top_investigator.review_count,
        "years_experience": top_investigator.years_experience,
        "daily_capacity": top_investigator.daily_capacity,
        "availability_status": top_investigator.availability_status,
        "recommended_reason": "Top-rated investigator for your company",
    }


@router.get("/investigators/available", response_model=List[InvestigatorSelectResponse])
async def get_available_investigators(
    company_name: str = Query(..., description="Insurance company name to filter"),
    limit: int = Query(50, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    """
    Get available investigators for a company (not at full capacity).
    Useful for showing capacity-based availability.
    """
    query = (
        select(Investigator)
        .where(Investigator.company_name == company_name)
        .where(Investigator.availability_status == "available")
        .order_by(Investigator.rating.desc())
        .limit(limit)
    )

    result = await db.execute(query)
    investigators = result.scalars().all()

    return [InvestigatorSelectResponse.from_orm(inv) for inv in investigators]
