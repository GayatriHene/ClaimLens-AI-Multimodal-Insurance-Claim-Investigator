"""Run migrations using synchronous connection."""

import asyncio
from sqlalchemy import text
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker

from app.core.config import get_settings
from app.db.base import Base

# Import all models to register them with Base
# This is REQUIRED for create_all() to work
from app.models import (
    Customer, Investigator, InsuranceCompany, Policy,
    Claim, EvidenceFile, AIReport, InvestigatorAction,
    ClaimAssignment
)

settings = get_settings()


async def init_db():
    """Initialize database with all tables."""
    # Create async engine
    engine = create_async_engine(
        settings.DATABASE_URL,
        echo=True,
    )

    # Create all tables
    async with engine.begin() as conn:
        print("Creating database tables...")
        await conn.run_sync(Base.metadata.create_all)
        print("✅ Database tables created successfully!")

    await engine.dispose()


async def main():
    """Main entry point."""
    try:
        await init_db()
        print("\n✅ Database initialization complete!")
        print("All tables have been created.")
    except Exception as e:
        print(f"\n❌ Error during initialization:")
        print(f"{type(e).__name__}: {str(e)}")
        raise


if __name__ == "__main__":
    asyncio.run(main())
