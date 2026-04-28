"""CRUD service for policies."""

from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Policy
from app.schemas import PolicyCreate, PolicyUpdate


class PolicyService:
    """Service for policy operations."""

    @staticmethod
    async def create(db: AsyncSession, policy: PolicyCreate) -> Policy:
        """Create a new policy."""
        db_policy = Policy(**policy.model_dump())
        db.add(db_policy)
        await db.commit()
        await db.refresh(db_policy)
        return db_policy

    @staticmethod
    async def get(db: AsyncSession, policy_id: UUID) -> Policy | None:
        """Get policy by ID."""
        result = await db.execute(select(Policy).where(Policy.id == policy_id))
        return result.scalar_one_or_none()

    @staticmethod
    async def get_by_customer(db: AsyncSession, customer_id: UUID) -> list[Policy]:
        """Get all policies for a customer."""
        result = await db.execute(
            select(Policy).where(Policy.customer_id == customer_id)
        )
        return result.scalars().all()

    @staticmethod
    async def list_all(db: AsyncSession) -> list[Policy]:
        """Get all policies."""
        result = await db.execute(select(Policy))
        return result.scalars().all()

    @staticmethod
    async def update(
        db: AsyncSession, policy_id: UUID, policy: PolicyUpdate
    ) -> Policy | None:
        """Update policy."""
        db_policy = await PolicyService.get(db, policy_id)
        if not db_policy:
            return None

        update_data = policy.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_policy, field, value)

        await db.commit()
        await db.refresh(db_policy)
        return db_policy

    @staticmethod
    async def delete(db: AsyncSession, policy_id: UUID) -> bool:
        """Delete policy."""
        db_policy = await PolicyService.get(db, policy_id)
        if not db_policy:
            return False

        await db.delete(db_policy)
        await db.commit()
        return True
