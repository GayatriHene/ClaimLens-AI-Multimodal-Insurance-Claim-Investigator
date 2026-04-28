"""Customer routes."""

from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.core.security import get_current_user
from app.models import Customer
from app.schemas import CustomerCreate, CustomerResponse, CustomerUpdate
from app.services import CustomerService, ClaimService
from app.schemas import ClaimResponse

router = APIRouter(prefix="/api/customers", tags=["customers"])


@router.post("/", response_model=CustomerResponse)
async def create_customer(
    customer: CustomerCreate, db: AsyncSession = Depends(get_db)
):
    """Create a new customer."""
    # Check if email exists
    existing = await CustomerService.get_by_email(db, customer.email)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered",
        )

    # Check if phone exists
    existing = await CustomerService.get_by_phone(db, customer.phone_number)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Phone number already registered",
        )

    db_customer = await CustomerService.create(db, customer)
    return db_customer


@router.get("/me", response_model=CustomerResponse)
async def get_current_customer_profile(
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Get current customer profile using JWT token."""
    customer_id_str = current_user.get("sub")
    if not customer_id_str:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
    try:
        customer_id = UUID(customer_id_str)
    except (ValueError, AttributeError):
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Invalid customer ID")
    customer = await CustomerService.get(db, customer_id)
    if not customer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Customer not found"
        )
    return customer


@router.get("/me/claims")
async def get_my_claims(
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Get all claims for the authenticated customer."""
    customer_id_str = current_user.get("sub")
    try:
        customer_id = UUID(customer_id_str)
    except (ValueError, AttributeError):
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Invalid customer ID")
    claims = await ClaimService.get_by_customer(db, customer_id)
    return claims


@router.get("/{customer_id}", response_model=CustomerResponse)
async def get_customer(
    customer_id: UUID, db: AsyncSession = Depends(get_db)
):
    """Get customer by ID."""
    customer = await CustomerService.get(db, customer_id)
    if not customer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Customer not found"
        )
    return customer


@router.put("/{customer_id}", response_model=CustomerResponse)
async def update_customer(
    customer_id: UUID, customer: CustomerUpdate, db: AsyncSession = Depends(get_db)
):
    """Update customer."""
    db_customer = await CustomerService.update(db, customer_id, customer)
    if not db_customer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Customer not found"
        )
    return db_customer


@router.delete("/{customer_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_customer(customer_id: UUID, db: AsyncSession = Depends(get_db)):
    """Delete customer."""
    success = await CustomerService.delete(db, customer_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Customer not found"
        )
