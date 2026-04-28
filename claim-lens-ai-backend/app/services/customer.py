"""CRUD service for customers."""

from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Customer
from app.schemas import CustomerCreate, CustomerUpdate


class CustomerService:
    """Service for customer operations."""

    @staticmethod
    async def create(db: AsyncSession, customer: CustomerCreate) -> Customer:
        """Create a new customer."""
        db_customer = Customer(**customer.model_dump())
        db.add(db_customer)
        await db.commit()
        await db.refresh(db_customer)
        return db_customer

    @staticmethod
    async def get(db: AsyncSession, customer_id: UUID) -> Customer | None:
        """Get customer by ID."""
        result = await db.execute(select(Customer).where(Customer.id == customer_id))
        return result.scalar_one_or_none()

    @staticmethod
    async def get_by_email(db: AsyncSession, email: str) -> Customer | None:
        """Get customer by email."""
        result = await db.execute(select(Customer).where(Customer.email == email))
        return result.scalar_one_or_none()

    @staticmethod
    async def get_by_phone(db: AsyncSession, phone: str) -> Customer | None:
        """Get customer by phone number."""
        result = await db.execute(
            select(Customer).where(Customer.phone_number == phone)
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def list_all(db: AsyncSession) -> list[Customer]:
        """Get all customers."""
        result = await db.execute(select(Customer))
        return result.scalars().all()

    @staticmethod
    async def update(
        db: AsyncSession, customer_id: UUID, customer: CustomerUpdate
    ) -> Customer | None:
        """Update customer."""
        db_customer = await CustomerService.get(db, customer_id)
        if not db_customer:
            return None

        update_data = customer.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_customer, field, value)

        await db.commit()
        await db.refresh(db_customer)
        return db_customer

    @staticmethod
    async def delete(db: AsyncSession, customer_id: UUID) -> bool:
        """Delete customer."""
        db_customer = await CustomerService.get(db, customer_id)
        if not db_customer:
            return False

        await db.delete(db_customer)
        await db.commit()
        return True
