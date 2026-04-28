import sys
import traceback

sys.path.insert(0, r'c:\Users\Abhishek\OneDrive\documents\ClaimLens-AI\claim-lens-ai-backend')

outfile = open(r'c:\temp\test_output.txt', 'w', encoding='utf-8')

def log(msg):
    print(msg)
    outfile.write(msg + '\n')
    outfile.flush()

steps = [
    ("fastapi", "import fastapi"),
    ("uvicorn", "import uvicorn"),
    ("sqlalchemy", "import sqlalchemy"),
    ("pydantic", "import pydantic"),
    ("pydantic_settings", "import pydantic_settings"),
    ("jwt (PyJWT)", "import jwt"),
    ("jwt.exceptions", "from jwt.exceptions import ExpiredSignatureError, DecodeError, InvalidTokenError"),
    ("passlib", "import passlib"),
    ("aiosqlite", "import aiosqlite"),
    ("boto3", "import boto3"),
    ("app.core.config", "from app.core.config import get_settings"),
    ("app.core.security", "from app.core.security import create_access_token"),
    ("app.db.session", "from app.db.session import engine"),
    ("app.schemas", "from app.schemas import OTPRequestSchema"),
    ("app.services", "from app.services import CustomerService"),
    ("app.api", "from app.api import api_router"),
    ("app.main", "from app.main import app"),
]

log("Testing imports step by step...\n")
for name, code in steps:
    try:
        exec(code)
        log(f"  OK: {name}")
    except Exception as e:
        log(f"  FAIL: {name}")
        log(f"    Error: {type(e).__name__}: {e}")
        tb = traceback.format_exc()
        log(tb)
        break

log("\nAll imports done.")
outfile.close()
