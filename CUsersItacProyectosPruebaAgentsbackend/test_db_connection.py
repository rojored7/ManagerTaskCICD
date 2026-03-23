"""Test database connection with asyncpg driver."""

import asyncio
import sys
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent))

from sqlalchemy.ext.asyncio import create_async_engine

async def test_connection():
    """Test if the database connection works with asyncpg."""
    # Use a test URL directly
    test_url = "postgresql+asyncpg://taskmanager_user:TaskManager2024!@localhost:5432/taskmanager"
    print(f"Testing connection...")

    try:
        # Create engine
        engine = create_async_engine(
            test_url,
            echo=True,
            pool_pre_ping=True,
        )

        # Test connection
        async with engine.begin() as conn:
            # Use raw SQL execution
            from sqlalchemy import text
            result = await conn.execute(text("SELECT 1"))
            print("✓ Database connection successful with asyncpg driver!")

        await engine.dispose()

    except Exception as e:
        print(f"✗ Connection failed: {e}")
        print("Make sure PostgreSQL is running and the database exists.")

if __name__ == "__main__":
    asyncio.run(test_connection())
