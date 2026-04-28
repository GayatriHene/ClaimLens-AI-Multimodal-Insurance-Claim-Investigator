"""Authentication routes."""

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from fastapi import APIRouter, Depends, HTTPException, status

from app.core.security import create_access_token, create_refresh_token, generate_otp
from app.core.config import get_settings
from app.db.session import get_db
from app.models import Customer, Investigator
from app.schemas import (
    OTPRequestSchema,
    OTPVerifySchema,
    TokenResponse,
    CustomerCreate,
    CustomerResponse,
    InvestigatorCreate,
    InvestigatorResponse,
)
from app.services import CustomerService, InvestigatorService

router = APIRouter(prefix="/api/auth", tags=["auth"])

# In production, use Redis for OTP storage (not in-memory)
otps_store: dict = {}


@router.post("/customer/request-otp")
async def customer_request_otp(
    request: OTPRequestSchema, db: AsyncSession = Depends(get_db)
):
    """Request OTP for customer login."""
    print(f"\n[REQUEST-OTP] Email/Phone: {request.email_or_phone}")
    
    customer = await CustomerService.get_by_email(db, request.email_or_phone)
    print(f"[REQUEST-OTP] Customer found: {customer is not None}")
    
    if not customer:
        # For security, don't reveal if user exists
        print(f"[REQUEST-OTP] Customer not found, but continuing for demo...")
        pass

    # Generate OTP
    otp = generate_otp()
    otps_store[request.email_or_phone] = otp
    print(f"[REQUEST-OTP] Generated OTP: {otp} (stored for key: {request.email_or_phone})")

    # TODO: Send OTP via email/SMS in production
    _settings = get_settings()
    response: dict = {"message": "OTP sent", "email_or_phone": request.email_or_phone}
    if _settings.DEBUG:
        # Return OTP in response during development (no email/SMS service needed)
        response["otp"] = otp
        response["dev_note"] = "OTP included in response (DEBUG mode only)"
    return response


@router.post("/customer/verify-otp", response_model=TokenResponse)
async def customer_verify_otp(
    request: OTPVerifySchema, db: AsyncSession = Depends(get_db)
):
    """Verify OTP and login customer."""
    # Debug logging
    print(f"\n[VERIFY-OTP] Email: {request.email_or_phone}")
    print(f"[VERIFY-OTP] Received OTP: {request.otp} (type: {type(request.otp).__name__})")
    print(f"[VERIFY-OTP] Stored OTPs keys: {list(otps_store.keys())}")
    
    if request.email_or_phone not in otps_store:
        print(f"[VERIFY-OTP] ERROR: Email/phone not found in otps_store")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="OTP not found or expired"
        )

    stored_otp = otps_store[request.email_or_phone]
    print(f"[VERIFY-OTP] Stored OTP: {stored_otp} (type: {type(stored_otp).__name__})")
    print(f"[VERIFY-OTP] OTP Match: {str(stored_otp) == str(request.otp)}")
    
    # Always compare as strings
    if str(stored_otp) != str(request.otp):
        print(f"[VERIFY-OTP] ERROR: OTP mismatch - stored={stored_otp}, received={request.otp}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid OTP"
        )

    # Get or create customer
    customer = await CustomerService.get_by_email(db, request.email_or_phone)
    if not customer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Customer not found"
        )

    # Create tokens
    access_token = create_access_token(
        {"sub": str(customer.id), "type": "customer"}
    )
    refresh_token = create_refresh_token({"sub": str(customer.id), "type": "customer"})

    # Clean up OTP
    del otps_store[request.email_or_phone]

    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
    }


@router.post("/investigator/request-otp")
async def investigator_request_otp(
    request: OTPRequestSchema, db: AsyncSession = Depends(get_db)
):
    """Request OTP for investigator login."""
    print(f"\n[INV-REQUEST-OTP] Email/Phone: {request.email_or_phone}")

    # Try email first, then phone
    investigator = await InvestigatorService.get_by_email(db, request.email_or_phone)
    if not investigator:
        investigator = await InvestigatorService.get_by_phone(db, request.email_or_phone)
    print(f"[INV-REQUEST-OTP] Investigator found: {investigator is not None}")

    # Generate OTP regardless (for security, don't reveal if user exists)
    otp = generate_otp()
    otps_store[request.email_or_phone] = otp
    print(f"[INV-REQUEST-OTP] Generated OTP: {otp}")

    _settings = get_settings()
    response: dict = {"message": "OTP sent", "email_or_phone": request.email_or_phone}
    if _settings.DEBUG:
        response["otp"] = otp
        response["dev_note"] = "OTP included in response (DEBUG mode only)"
    return response


@router.post("/investigator/verify-otp", response_model=TokenResponse)
async def investigator_verify_otp(
    request: OTPVerifySchema, db: AsyncSession = Depends(get_db)
):
    """Verify OTP and login investigator."""
    print(f"\n[INV-VERIFY-OTP] Email/Phone: {request.email_or_phone}")
    print(f"[INV-VERIFY-OTP] Received OTP: {request.otp}")
    print(f"[INV-VERIFY-OTP] Stored OTP keys: {list(otps_store.keys())}")

    if request.email_or_phone not in otps_store:
        print(f"[INV-VERIFY-OTP] ERROR: identifier not in otps_store")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="OTP not found or expired"
        )

    stored_otp = otps_store[request.email_or_phone]
    print(f"[INV-VERIFY-OTP] Stored OTP: {stored_otp}, Match: {str(stored_otp) == str(request.otp)}")

    if str(stored_otp) != str(request.otp):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid OTP"
        )

    # Look up investigator by email OR phone
    investigator = await InvestigatorService.get_by_email(db, request.email_or_phone)
    if not investigator:
        investigator = await InvestigatorService.get_by_phone(db, request.email_or_phone)
    if not investigator:
        print(f"[INV-VERIFY-OTP] ERROR: Investigator not found for {request.email_or_phone}")
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Investigator not found"
        )

    # Create tokens
    access_token = create_access_token(
        {"sub": str(investigator.id), "type": "investigator"}
    )
    refresh_token = create_refresh_token(
        {"sub": str(investigator.id), "type": "investigator"}
    )

    # Clean up OTP
    del otps_store[request.email_or_phone]

    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
    }


# ============================================================================
# CUSTOMER REGISTRATION
# ============================================================================


@router.post("/customer/register", response_model=CustomerResponse)
async def customer_register(
    request: CustomerCreate, db: AsyncSession = Depends(get_db)
):
    """Register a new customer."""
    # Check if customer already exists by email
    existing_email = await CustomerService.get_by_email(db, request.email)
    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already registered",
        )

    # Check if phone number already exists
    existing_phone = await db.execute(
        select(Customer).where(Customer.phone_number == request.phone_number)
    )
    if existing_phone.scalar():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Phone number already registered",
        )

    # Create customer
    customer = await CustomerService.create(db, request)
    return customer


# ============================================================================
# INVESTIGATOR REGISTRATION
# ============================================================================


@router.post("/investigator/register", response_model=InvestigatorResponse)
async def investigator_register(
    request: InvestigatorCreate, db: AsyncSession = Depends(get_db)
):
    """Register a new investigator."""
    # Check if investigator already exists by email
    existing_email = await InvestigatorService.get_by_email(db, request.email)
    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already registered",
        )

    # Check if phone number already exists
    existing_phone = await db.execute(
        select(Investigator).where(Investigator.phone_number == request.phone_number)
    )
    if existing_phone.scalar():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Phone number already registered",
        )

    # Create investigator
    investigator = await InvestigatorService.create(db, request)
    return investigator
