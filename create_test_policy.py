#!/usr/bin/env python3
"""Create a test policy for the test customer."""

import asyncio
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker
from sqlalchemy import text
import uuid

DATABASE_URL = "postgresql+asyncpg://user:password@localhost:5432/claimlens"

async def create_test_policy():
    engine = create_async_engine(DATABASE_URL, echo=False)
    async_session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    
    async with async_session() as session:
        customer_id = "369571bb-0106-4b7d-95b1-d1c901fad64f"
        
        # Get first insurance company
        result = await session.execute(text("SELECT id FROM insurance_companies LIMIT 1"))
        company_id = result.scalar()
        
        if company_id:
            policy_id = str(uuid.uuid4())
            print(f"Creating policy {policy_id} for customer {customer_id}")
            print(f"Using company {company_id}")
            
            # Insert policy
            await session.execute(text(f"""
                INSERT INTO policies (id, customer_id, insurance_company_id, policy_number, 
                    policy_start_date, policy_end_date, deductible_amount, max_claims_per_year, 
                    coverage_type, is_active, created_at, updated_at)
                VALUES ('{policy_id}'::uuid, '{customer_id}'::uuid, '{company_id}'::uuid, 'TEST-POL-2026-001',
                    '2024-01-01'::date, '2025-12-31'::date, 5000.0, 5, 'comprehensive', true, NOW(), NOW())
                ON CONFLICT (policy_number) DO NOTHING
            """))
            await session.commit()
            print(f"Policy created successfully: {policy_id}")
            return policy_id
        else:
            print("No insurance companies found - you may need to run the seed script first")
    
    await engine.dispose()

if __name__ == "__main__":
    try:
        policy_id = asyncio.run(create_test_policy())
        print(f"\n[SUCCESS] Test policy ID: {policy_id}")
    except Exception as e:
        print(f"[ERROR] {e}")
        import traceback
        traceback.print_exc()
