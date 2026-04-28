#!/usr/bin/env python3
"""
Test script to verify OTP verification endpoint with user_type field
"""
import requests
import json

BASE_URL = "http://127.0.0.1:8000"

def test_otp_flow():
    """Test the complete OTP flow"""
    
    # Test email
    email = "test@example.com"
    
    print("=" * 60)
    print("TESTING OTP FLOW WITH user_type FIELD")
    print("=" * 60)
    
    # Step 1: Request OTP
    print("\n[STEP 1] Requesting OTP...")
    request_otp_payload = {"email_or_phone": email}
    print(f"Payload: {json.dumps(request_otp_payload, indent=2)}")
    
    try:
        response = requests.post(
            f"{BASE_URL}/api/auth/customer/request-otp",
            json=request_otp_payload
        )
        print(f"Status: {response.status_code}")
        print(f"Response: {response.json()}")
        
        if response.status_code != 200:
            print("❌ Failed to request OTP")
            return False
        print("✅ OTP requested successfully")
    except Exception as e:
        print(f"❌ Error: {e}")
        return False
    
    # Step 2: Verify OTP with user_type field
    print("\n[STEP 2] Verifying OTP (WITH user_type field)...")
    verify_otp_payload = {
        "email_or_phone": email,
        "otp": "123456",
        "user_type": "customer"  # THIS IS THE KEY FIX
    }
    print(f"Payload: {json.dumps(verify_otp_payload, indent=2)}")
    
    try:
        response = requests.post(
            f"{BASE_URL}/api/auth/customer/verify-otp",
            json=verify_otp_payload
        )
        print(f"Status: {response.status_code}")
        print(f"Response: {response.json()}")
        
        if response.status_code == 200:
            print("✅ OTP verified successfully!")
            token_data = response.json()
            print(f"\nAccess Token: {token_data.get('access_token', 'N/A')[:50]}...")
            return True
        else:
            print(f"❌ Failed to verify OTP (Status: {response.status_code})")
            return False
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

if __name__ == "__main__":
    success = test_otp_flow()
    print("\n" + "=" * 60)
    if success:
        print("✅ TEST PASSED - OTP flow works with user_type field!")
    else:
        print("❌ TEST FAILED - There are still issues")
    print("=" * 60)
