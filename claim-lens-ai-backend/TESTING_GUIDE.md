"""
QUICK TESTING GUIDE - ClaimLens AI Backend

This file contains practical examples for testing the API.
"""

# ============================================================================
# 1. START THE BACKEND
# ============================================================================

# Terminal 1: Start services
# docker-compose up -d

# Terminal 2: Seed database
# python seed.py

# Terminal 3: Run API
# uvicorn app.main:app --reload

# Access API: http://localhost:8000
# Swagger UI: http://localhost:8000/docs


# ============================================================================
# 2. PYTHON ASYNC CLIENT EXAMPLE
# ============================================================================

import httpx
import asyncio
import json


async def test_complete_flow():
    """Test complete claim workflow."""
    
    base_url = "http://localhost:8000"
    
    async with httpx.AsyncClient() as client:
        print("=" * 60)
        print("ClaimLens AI - Complete Workflow Test")
        print("=" * 60)
        
        # ====== AUTHENTICATION ======
        print("\n[1] Customer Request OTP...")
        response = await client.post(
            f"{base_url}/api/auth/customer/request-otp",
            json={"email_or_phone": "john@example.com"}
        )
        print(f"✓ {response.json()}")
        
        # Note: For testing, OTP is generated and printed to console
        # In production, it would be sent via email/SMS
        print("  (Use OTP from console or any value for demo)")
        
        print("\n[2] Customer Verify OTP...")
        response = await client.post(
            f"{base_url}/api/auth/customer/verify-otp",
            json={
                "email_or_phone": "john@example.com",
                "otp": "123456",
                "user_type": "customer"
            }
        )
        tokens = response.json()
        access_token = tokens["access_token"]
        print(f"✓ Access Token: {access_token[:50]}...")
        
        headers = {"Authorization": f"Bearer {access_token}"}
        
        # ====== GET CUSTOMER PROFILE ======
        print("\n[3] Get Customer Profile...")
        # Note: In production, implement JWT validation in routes
        # For now, this is a placeholder
        
        # ====== GET POLICIES ======
        print("\n[4] Getting Available Policies...")
        response = await client.get(
            f"{base_url}/api/claims/customer/550e8400-e29b-41d4-a716-446655440000"
        )
        claims = response.json()
        print(f"✓ Found {len(claims)} claims")
        
        # ====== CREATE A NEW CLAIM ======
        print("\n[5] Create New Claim...")
        claim_data = {
            "policy_id": "770e8400-e29b-41d4-a716-446655440002",
            "claim_type": "accident",
            "incident_datetime": "2026-02-03T14:30:00",
            "incident_location_lat": 19.0760,
            "incident_location_lng": 72.8777,
            "incident_location_address": "Mumbai, Maharashtra, India",
            "incident_location_method": "live_location",
            "incident_description": "Vehicle collision at traffic intersection"
        }
        response = await client.post(
            f"{base_url}/api/claims/?customer_id=550e8400-e29b-41d4-a716-446655440000",
            json=claim_data
        )
        claim = response.json()
        claim_id = claim["id"]
        claim_number = claim["claim_number"]
        print(f"✓ Claim Created: {claim_number}")
        print(f"  ID: {claim_id}")
        print(f"  Status: {claim['status']}")
        
        # ====== GET PRESIGNED UPLOAD URL ======
        print("\n[6] Get Presigned Upload URL for Evidence...")
        presign_request = {
            "claim_id": claim_id,
            "evidence_type": "photo",
            "filename": "accident_photo.jpg",
            "mime_type": "image/jpeg",
            "size_bytes": 1024576
        }
        response = await client.post(
            f"{base_url}/api/storage/presign-upload",
            json=presign_request
        )
        upload_data = response.json()
        storage_key = upload_data["storage_key"]
        presigned_url = upload_data["presigned_url"]
        print(f"✓ Upload URL Generated")
        print(f"  Storage Key: {storage_key[:60]}...")
        print(f"  Expires In: {upload_data['expires_in']} seconds")
        
        # In production, you would upload file using presigned_url
        # with: PUT request with file content
        
        # For demo, simulate file upload by confirming
        print("\n[7] Confirm Evidence Upload...")
        confirm_params = {
            "storage_key": storage_key,
            "file_name": "accident_photo.jpg",
            "evidence_type": "photo",
            "size": 1024576
        }
        # Note: This will fail without actual file in S3
        # but demonstrates the flow
        
        # ====== SUBMIT CLAIM ======
        print("\n[8] Submit Claim...")
        response = await client.post(
            f"{base_url}/api/claims/{claim_id}/submit"
        )
        claim_updated = response.json()
        print(f"✓ Claim Submitted")
        print(f"  New Status: {claim_updated['status']}")
        
        # ====== GET AVAILABLE INVESTIGATORS ======
        print("\n[9] Get Available Investigators...")
        response = await client.get(
            f"{base_url}/api/investigators/available/list?limit=5"
        )
        investigators = response.json()
        print(f"✓ Found {len(investigators)} available investigators")
        if investigators:
            inv = investigators[0]
            print(f"  Top: {inv['full_name']} (Rating: {inv['rating']}/5)")
            investigator_id = inv["id"]
            
            # ====== ASSIGN INVESTIGATOR ======
            print("\n[10] Assign Investigator to Claim...")
            response = await client.post(
                f"{base_url}/api/claims/{claim_id}/assign-investigator",
                json={"investigator_id": investigator_id}
            )
            claim_assigned = response.json()
            print(f"✓ Investigator Assigned")
            print(f"  Assigned Investigator ID: {claim_assigned['assigned_investigator_id']}")
            print(f"  Status: {claim_assigned['status']}")
            
            # ====== INVESTIGATOR LOGIN ======
            print("\n[11] Investigator Login with OTP...")
            response = await client.post(
                f"{base_url}/api/auth/investigator/request-otp",
                json={"email_or_phone": "priya.sharma@investigator.com"}
            )
            print(f"✓ OTP Requested for investigator")
            
            # ====== INVESTIGATOR DASHBOARD ======
            print("\n[12] Get Investigator Dashboard...")
            response = await client.get(
                f"{base_url}/api/investigator-portal/dashboard/{investigator_id}"
            )
            dashboard = response.json()
            print(f"✓ Dashboard Retrieved")
            print(f"  Total Assigned: {dashboard['total_assigned_claims']}")
            print(f"  Pending: {dashboard['pending_claims']}")
            print(f"  Approved: {dashboard['approved_claims']}")
            
            # ====== ADD INVESTIGATOR ACTION ======
            print("\n[13] Investigator Adds Note...")
            action_data = {
                "action_type": "note_added",
                "action_reason": "Initial assessment: minor vehicle damage, consistent with incident description",
                "action_metadata": {
                    "assessment_time_minutes": 30,
                    "document_reviewed": ["photos", "policy"],
                    "next_step": "Wait for invoice"
                }
            }
            response = await client.post(
                f"{base_url}/api/investigator-portal/{investigator_id}/claims/{claim_id}/actions",
                json=action_data
            )
            action = response.json()
            print(f"✓ Note Added")
            print(f"  Type: {action['action_type']}")
            print(f"  Timestamp: {action['created_at']}")
            
            # ====== GET CLAIM ACTIONS HISTORY ======
            print("\n[14] Get Claim Action History...")
            response = await client.get(
                f"{base_url}/api/investigator-portal/{investigator_id}/claims/{claim_id}/actions"
            )
            actions = response.json()
            print(f"✓ Action History Retrieved")
            print(f"  Total Actions: {len(actions)}")
            for i, act in enumerate(actions, 1):
                print(f"  {i}. {act['action_type']} - {act['created_at']}")
        
        # ====== HEALTH CHECK ======
        print("\n[15] Health Check...")
        response = await client.get(f"{base_url}/health")
        health = response.json()
        print(f"✓ {health['status'].upper()}")
        
        print("\n" + "=" * 60)
        print("✓ Complete workflow test finished successfully!")
        print("=" * 60)


# ============================================================================
# 3. RUN THE TEST
# ============================================================================

if __name__ == "__main__":
    asyncio.run(test_complete_flow())


# ============================================================================
# 4. CURL EXAMPLES
# ============================================================================

"""
# Request OTP
curl -X POST http://localhost:8000/api/auth/customer/request-otp \
  -H "Content-Type: application/json" \
  -d '{"email_or_phone": "john@example.com"}'

# Verify OTP
curl -X POST http://localhost:8000/api/auth/customer/verify-otp \
  -H "Content-Type: application/json" \
  -d '{
    "email_or_phone": "john@example.com",
    "otp": "123456",
    "user_type": "customer"
  }'

# Get available investigators
curl -X GET "http://localhost:8000/api/investigators/available/list?limit=5"

# Create claim
curl -X POST "http://localhost:8000/api/claims/?customer_id=550e8400-e29b-41d4-a716-446655440000" \
  -H "Content-Type: application/json" \
  -d '{
    "policy_id": "770e8400-e29b-41d4-a716-446655440002",
    "claim_type": "accident",
    "incident_datetime": "2026-02-03T14:30:00",
    "incident_location_lat": 19.0760,
    "incident_location_lng": 72.8777,
    "incident_location_address": "Mumbai, India",
    "incident_location_method": "live_location",
    "incident_description": "Vehicle collision at traffic signal"
  }'

# Get presigned upload URL
curl -X POST http://localhost:8000/api/storage/presign-upload \
  -H "Content-Type: application/json" \
  -d '{
    "claim_id": "880e8400-e29b-41d4-a716-446655440003",
    "evidence_type": "photo",
    "filename": "accident_photo.jpg",
    "mime_type": "image/jpeg",
    "size_bytes": 1024576
  }'

# Submit claim
curl -X POST http://localhost:8000/api/claims/880e8400-e29b-41d4-a716-446655440003/submit

# Assign investigator
curl -X POST http://localhost:8000/api/claims/880e8400-e29b-41d4-a716-446655440003/assign-investigator \
  -H "Content-Type: application/json" \
  -d '{
    "investigator_id": "660e8400-e29b-41d4-a716-446655440001"
  }'

# Get investigator dashboard
curl -X GET http://localhost:8000/api/investigator-portal/dashboard/660e8400-e29b-41d4-a716-446655440001

# Get claim details for investigator
curl -X GET http://localhost:8000/api/investigator-portal/660e8400-e29b-41d4-a716-446655440001/claims/880e8400-e29b-41d4-a716-446655440003/details

# Add investigator action
curl -X POST http://localhost:8000/api/investigator-portal/660e8400-e29b-41d4-a716-446655440001/claims/880e8400-e29b-41d4-a716-446655440003/actions \
  -H "Content-Type: application/json" \
  -d '{
    "action_type": "approved",
    "action_reason": "All documents verified, no fraud indicators",
    "action_metadata": {"verified_by": "manual_review"}
  }'

# Health check
curl -X GET http://localhost:8000/health
"""


# ============================================================================
# 5. POSTMAN COLLECTION
# ============================================================================

"""
Import this collection into Postman for testing:

{
  "info": {
    "name": "ClaimLens AI Backend",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Auth",
      "item": [
        {
          "name": "Customer Request OTP",
          "request": {
            "method": "POST",
            "url": "{{base_url}}/api/auth/customer/request-otp",
            "body": {
              "mode": "raw",
              "raw": "{\n  \"email_or_phone\": \"john@example.com\"\n}"
            }
          }
        },
        {
          "name": "Customer Verify OTP",
          "request": {
            "method": "POST",
            "url": "{{base_url}}/api/auth/customer/verify-otp",
            "body": {
              "mode": "raw",
              "raw": "{\n  \"email_or_phone\": \"john@example.com\",\n  \"otp\": \"123456\",\n  \"user_type\": \"customer\"\n}"
            }
          }
        }
      ]
    },
    {
      "name": "Claims",
      "item": [
        {
          "name": "Create Claim",
          "request": {
            "method": "POST",
            "url": "{{base_url}}/api/claims?customer_id=550e8400-e29b-41d4-a716-446655440000"
          }
        }
      ]
    }
  ],
  "variable": [
    {
      "key": "base_url",
      "value": "http://localhost:8000"
    }
  ]
}
"""


# ============================================================================
# 6. TEST DATA IDS (FROM SEED SCRIPT)
# ============================================================================

"""
Customer IDs:
- john@example.com: 550e8400-e29b-41d4-a716-446655440000 (approx, actual from DB)
- jane@example.com: (check from DB)
- rajesh@example.com: (check from DB)

Investigator IDs:
- INV001 - Priya Sharma
- INV002 - Amit Patel
- INV003 - Neha Gupta

Insurance Companies (auto-seeded):
- Royal Sundaram
- Tata AIG
- ICICI Lombard
- Bajaj Allianz
- HDFC Ergo

To get actual IDs, query the database or check API responses.
"""


# ============================================================================
# 7. DEBUGGING TIPS
# ============================================================================

"""
1. Check Logs
   docker-compose logs postgres
   docker-compose logs redis
   uvicorn output on terminal

2. Database Queries
   psql -h localhost -U claimlens_user -d claimlens_db
   SELECT * FROM customers;
   SELECT * FROM claims;

3. S3 Testing
   - For local testing, use MinIO (included in docker-compose)
   - For AWS, verify IAM credentials and bucket permissions

4. API Documentation
   - Swagger UI: http://localhost:8000/docs
   - ReDoc: http://localhost:8000/redoc

5. Common Issues
   - Port 8000 already in use: Change port in uvicorn command
   - Database connection failed: Check docker-compose is running
   - S3 errors: Verify credentials and bucket name in .env
   - CORS errors: Check CORS_ORIGINS in .env includes frontend URL
"""
