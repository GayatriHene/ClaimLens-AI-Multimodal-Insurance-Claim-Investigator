"""Insurance companies and test data seed script.

Usage:
    python seed.py
"""

import asyncio
from datetime import datetime, timedelta
from uuid import uuid4

from sqlalchemy import select
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker

from app.core.config import get_settings
from app.db.base import Base
from app.models import (
    InsuranceCompany,
    Customer,
    Investigator,
    Policy,
    CoverageType,
)

settings = get_settings()


async def seed_insurance_companies(session: AsyncSession) -> None:
    """Seed insurance companies."""
    companies_data = [
        {"name": "Royal Sundaram"},
        {"name": "Tata AIG"},
        {"name": "ICICI Lombard"},
        {"name": "Bajaj Allianz"},
        {"name": "HDFC Ergo"},
    ]

    for company_data in companies_data:
        # Check if company already exists
        result = await session.execute(
            select(InsuranceCompany).where(
                InsuranceCompany.name == company_data["name"]
            )
        )
        if not result.scalar_one_or_none():
            company = InsuranceCompany(
                id=uuid4(),
                name=company_data["name"],
                created_at=datetime.utcnow(),
            )
            session.add(company)
            print(f"  ✓ Added {company_data['name']}")

    await session.commit()
    print("✓ Insurance companies seeded\n")


async def seed_test_customers(session: AsyncSession) -> None:
    """Seed test customers."""
    customers_data = [
        {
            "full_name": "John Doe",
            "email": "john@example.com",
            "phone_number": "+91-9876543210",
            "date_of_birth": "1990-01-15",
            "address": "123 Main Street, Mumbai, India",
        },
        {
            "full_name": "Jane Smith",
            "email": "jane@example.com",
            "phone_number": "+91-9876543211",
            "date_of_birth": "1992-05-20",
            "address": "456 Oak Avenue, Bangalore, India",
        },
        {
            "full_name": "Rajesh Kumar",
            "email": "rajesh@example.com",
            "phone_number": "+91-9876543212",
            "date_of_birth": "1985-08-10",
            "address": "789 Pine Road, Delhi, India",
        },
    ]

    for customer_data in customers_data:
        result = await session.execute(
            select(Customer).where(Customer.email == customer_data["email"])
        )
        if not result.scalar_one_or_none():
            customer = Customer(
                id=uuid4(),
                **customer_data,
                is_active=True,
                created_at=datetime.utcnow(),
                updated_at=datetime.utcnow(),
            )
            session.add(customer)
            print(f"  ✓ Added customer: {customer_data['full_name']}")

    await session.commit()
    print("✓ Test customers seeded\n")


async def seed_test_investigators(session: AsyncSession) -> None:
    """Seed test investigators."""
    investigators_data = [
        {
            "investigator_id": "INV001",
            "full_name": "Priya Sharma",
            "email": "priya.sharma@investigator.com",
            "phone_number": "+91-8765432101",
            "company_name": "ABC Insurance Investigations",
            "rating": 4.8,
            "review_count": 45,
            "years_experience": 8,
            "daily_capacity": 15,
        },
        {
            "investigator_id": "INV002",
            "full_name": "Amit Patel",
            "email": "amit.patel@investigator.com",
            "phone_number": "+91-8765432102",
            "company_name": "XYZ Claims Solutions",
            "rating": 4.6,
            "review_count": 38,
            "years_experience": 6,
            "daily_capacity": 12,
        },
        {
            "investigator_id": "INV003",
            "full_name": "Neha Gupta",
            "email": "neha.gupta@investigator.com",
            "phone_number": "+91-8765432103",
            "company_name": "ABC Insurance Investigations",
            "rating": 4.9,
            "review_count": 52,
            "years_experience": 10,
            "daily_capacity": 20,
        },
    ]

    for investigator_data in investigators_data:
        result = await session.execute(
            select(Investigator).where(
                Investigator.investigator_id == investigator_data["investigator_id"]
            )
        )
        if not result.scalar_one_or_none():
            investigator = Investigator(
                id=uuid4(),
                **investigator_data,
                is_active=True,
                created_at=datetime.utcnow(),
                updated_at=datetime.utcnow(),
            )
            session.add(investigator)
            print(f"  ✓ Added investigator: {investigator_data['full_name']}")

    await session.commit()
    print("✓ Test investigators seeded\n")


async def seed_test_policies(session: AsyncSession) -> None:
    """Seed test policies."""
    # Get sample data
    customers = await session.execute(select(Customer))
    customer_list = customers.scalars().all()

    companies = await session.execute(select(InsuranceCompany))
    company_list = companies.scalars().all()

    if customer_list and company_list:
        policies_data = [
            {
                "customer_id": customer_list[0].id,
                "insurance_company_id": company_list[0].id,
                "policy_number": "POL-2024-001",
                "policy_start_date": "2024-01-01",
                "policy_end_date": "2025-01-01",
                "deductible_amount": 5000.0,
                "max_claims_per_year": 3,
                "coverage_type": CoverageType.COMPREHENSIVE,
            },
            {
                "customer_id": customer_list[1].id,
                "insurance_company_id": company_list[1].id,
                "policy_number": "POL-2024-002",
                "policy_start_date": "2024-02-15",
                "policy_end_date": "2025-02-15",
                "deductible_amount": 10000.0,
                "max_claims_per_year": 2,
                "coverage_type": CoverageType.THIRD_PARTY,
            },
        ]

        for policy_data in policies_data:
            result = await session.execute(
                select(Policy).where(Policy.policy_number == policy_data["policy_number"])
            )
            if not result.scalar_one_or_none():
                policy = Policy(
                    id=uuid4(),
                    **policy_data,
                    is_active=True,
                    created_at=datetime.utcnow(),
                    updated_at=datetime.utcnow(),
                )
                session.add(policy)
                print(f"  ✓ Added policy: {policy_data['policy_number']}")

        await session.commit()
    print("✓ Test policies seeded\n")


async def main() -> None:
    """Run seeding."""
    print("\n" + "=" * 60)
    print("ClaimLens AI Database Seeding")
    print("=" * 60 + "\n")

    engine = create_async_engine(settings.DATABASE_URL, echo=False)

    # Create tables if they don't exist
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    AsyncSessionLocal = sessionmaker(
        engine, class_=AsyncSession, expire_on_commit=False, future=True
    )

    async with AsyncSessionLocal() as session:
        await seed_insurance_companies(session)
        await seed_test_customers(session)
        await seed_test_investigators(session)
        await seed_test_policies(session)

    await engine.dispose()

    print("=" * 60)
    print("✓ Database seeding completed successfully!")
    print("=" * 60)
    print("\nTest Credentials:")
    print("  Customer Email: john@example.com")
    print("  Investigator ID: INV001")
    print("\nAPI Documentation: http://localhost:8000/docs")
    print("=" * 60 + "\n")


if __name__ == "__main__":
    asyncio.run(main())
