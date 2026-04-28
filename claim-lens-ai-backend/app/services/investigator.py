"""CRUD service for investigators."""

from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Investigator
from app.schemas import InvestigatorCreate, InvestigatorUpdate


class InvestigatorService:
    """Service for investigator operations."""

    @staticmethod
    async def create(db: AsyncSession, investigator: InvestigatorCreate) -> Investigator:
        """Create a new investigator."""
        db_investigator = Investigator(**investigator.model_dump())
        db.add(db_investigator)
        await db.commit()
        await db.refresh(db_investigator)
        return db_investigator

    @staticmethod
    async def get(db: AsyncSession, investigator_id: UUID) -> Investigator | None:
        """Get investigator by ID."""
        result = await db.execute(
            select(Investigator).where(Investigator.id == investigator_id)
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def get_by_investigator_id(
        db: AsyncSession, inv_id: str
    ) -> Investigator | None:
        """Get investigator by investigator_id."""
        result = await db.execute(
            select(Investigator).where(Investigator.investigator_id == inv_id)
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def get_by_email(db: AsyncSession, email: str) -> Investigator | None:
        """Get investigator by email."""
        result = await db.execute(
            select(Investigator).where(Investigator.email == email)
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def get_by_phone(db: AsyncSession, phone: str) -> Investigator | None:
        """Get investigator by phone number."""
        result = await db.execute(
            select(Investigator).where(Investigator.phone_number == phone)
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def list_all(db: AsyncSession) -> list[Investigator]:
        """Get all investigators."""
        result = await db.execute(select(Investigator))
        return result.scalars().all()

    @staticmethod
    async def list_available(db: AsyncSession, limit: int = 10) -> list[Investigator]:
        """Get available investigators."""
        result = await db.execute(
            select(Investigator)
            .where(
                (Investigator.availability_status == "available")
                & (Investigator.is_active == True)
            )
            .limit(limit)
        )
        return result.scalars().all()

    @staticmethod
    async def update(
        db: AsyncSession, investigator_id: UUID, investigator: InvestigatorUpdate
    ) -> Investigator | None:
        """Update investigator."""
        db_investigator = await InvestigatorService.get(db, investigator_id)
        if not db_investigator:
            return None

        update_data = investigator.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_investigator, field, value)

        await db.commit()
        await db.refresh(db_investigator)
        return db_investigator

    @staticmethod
    async def delete(db: AsyncSession, investigator_id: UUID) -> bool:
        """Delete investigator."""
        db_investigator = await InvestigatorService.get(db, investigator_id)
        if not db_investigator:
            return False

        await db.delete(db_investigator)
        await db.commit()
        return True
