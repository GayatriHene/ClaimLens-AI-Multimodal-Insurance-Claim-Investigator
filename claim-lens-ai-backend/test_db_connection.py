"""Test PostgreSQL database connection."""

import asyncio
import sys

from sqlalchemy import text
from sqlalchemy.ext.asyncio import create_async_engine

from app.core.config import get_settings

settings = get_settings()


async def test_connection():
    """Test database connection."""
    print(f"Testing connection to: {settings.DATABASE_URL}")
    print("-" * 60)

    try:
        # Create engine
        engine = create_async_engine(
            settings.DATABASE_URL,
            echo=True,
        )

        # Test connection
        async with engine.begin() as conn:
            result = await conn.execute(text("SELECT version()"))
            version = result.fetchone()
            print(f"\n✅ Connection successful!")
            print(f"PostgreSQL Version: {version[0]}")

            # Get database info
            result = await conn.execute(
                text(
                    "SELECT current_database(), current_user, current_timestamp"
                )
            )
            db_info = result.fetchone()
            print(f"\nDatabase Information:")
            print(f"  Database: {db_info[0]}")
            print(f"  User: {db_info[1]}")
            print(f"  Current Time: {db_info[2]}")

        await engine.dispose()
        return True

    except Exception as e:
        print(f"\n❌ Connection failed!")
        print(f"Error: {type(e).__name__}")
        print(f"Details: {str(e)}")
        return False


if __name__ == "__main__":
    success = asyncio.run(test_connection())
    sys.exit(0 if success else 1)
