"""API Documentation and Examples"""

# ClaimLens AI Backend API Documentation

## Base URL
```
http://localhost:8000
```

## Swagger UI
```
http://localhost:8000/docs
```

---

## Authentication Endpoints

### 1. Customer Request OTP
**Endpoint:** `POST /api/auth/customer/request-otp`

**Request:**
```json
{
  "email_or_phone": "john@example.com"
}
```

**Response:**
```json
{
  "message": "OTP sent",
  "email_or_phone": "john@example.com"
}
```

---

### 2. Customer Verify OTP
**Endpoint:** `POST /api/auth/customer/verify-otp`

**Request:**
```json
{
  "email_or_phone": "john@example.com",
  "otp": "123456",
  "user_type": "customer"
}
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer"
}
```

---

### 3. Investigator Request OTP
**Endpoint:** `POST /api/auth/investigator/request-otp`

**Request:**
```json
{
  "email_or_phone": "priya.sharma@investigator.com"
}
```

---

### 4. Investigator Verify OTP
**Endpoint:** `POST /api/auth/investigator/verify-otp`

**Request:**
```json
{
  "email_or_phone": "priya.sharma@investigator.com",
  "otp": "123456",
  "user_type": "investigator"
}
```

---

## Customer Endpoints

### 5. Create Customer
**Endpoint:** `POST /api/customers/`

**Request:**
```json
{
  "full_name": "John Doe",
  "email": "john@example.com",
  "phone_number": "+91-9876543210",
  "date_of_birth": "1990-01-15",
  "address": "123 Main Street, Mumbai"
}
```

**Response:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "full_name": "John Doe",
  "email": "john@example.com",
  "phone_number": "+91-9876543210",
  "date_of_birth": "1990-01-15",
  "address": "123 Main Street, Mumbai",
  "is_active": true,
  "created_at": "2026-02-03T10:00:00",
  "updated_at": "2026-02-03T10:00:00"
}
```

---

### 6. Get Customer Profile
**Endpoint:** `GET /api/customers/me`

**Response:** (same as create response)

---

### 7. Get Customer by ID
**Endpoint:** `GET /api/customers/{customer_id}`

---

### 8. Update Customer
**Endpoint:** `PUT /api/customers/{customer_id}`

**Request:**
```json
{
  "full_name": "John Smith",
  "phone_number": "+91-9876543211"
}
```

---

## Investigator Endpoints

### 9. Create Investigator
**Endpoint:** `POST /api/investigators/`

**Request:**
```json
{
  "investigator_id": "INV004",
  "full_name": "Priya Sharma",
  "email": "priya.sharma@investigator.com",
  "phone_number": "+91-8765432101",
  "company_name": "ABC Insurance Investigations",
  "years_experience": 8,
  "daily_capacity": 15
}
```

**Response:**
```json
{
  "id": "660e8400-e29b-41d4-a716-446655440001",
  "investigator_id": "INV004",
  "full_name": "Priya Sharma",
  "email": "priya.sharma@investigator.com",
  "phone_number": "+91-8765432101",
  "company_name": "ABC Insurance Investigations",
  "rating": 4.0,
  "review_count": 0,
  "years_experience": 8,
  "daily_capacity": 15,
  "availability_status": "available",
  "is_active": true,
  "created_at": "2026-02-03T10:00:00",
  "updated_at": "2026-02-03T10:00:00"
}
```

---

### 10. List Available Investigators
**Endpoint:** `GET /api/investigators/available/list?limit=10`

**Response:**
```json
[
  {
    "id": "660e8400-e29b-41d4-a716-446655440001",
    "investigator_id": "INV001",
    "full_name": "Priya Sharma",
    "availability_status": "available",
    ...
  }
]
```

---

## Claims Endpoints

### 11. Create Claim
**Endpoint:** `POST /api/claims/?customer_id={customer_id}`

**Request:**
```json
{
  "policy_id": "770e8400-e29b-41d4-a716-446655440002",
  "claim_type": "accident",
  "incident_datetime": "2026-02-01T14:30:00",
  "incident_location_lat": 19.0760,
  "incident_location_lng": 72.8777,
  "incident_location_address": "Mumbai, India",
  "incident_location_method": "live_location",
  "incident_description": "Vehicle collision at traffic signal"
}
```

**Response:**
```json
{
  "id": "880e8400-e29b-41d4-a716-446655440003",
  "claim_number": "CLM-2026-000001",
  "customer_id": "550e8400-e29b-41d4-a716-446655440000",
  "policy_id": "770e8400-e29b-41d4-a716-446655440002",
  "assigned_investigator_id": null,
  "status": "draft",
  "claim_type": "accident",
  "incident_datetime": "2026-02-01T14:30:00",
  "incident_location_lat": 19.0760,
  "incident_location_lng": 72.8777,
  "incident_location_address": "Mumbai, India",
  "incident_description": "Vehicle collision at traffic signal",
  "decision_reason": null,
  "created_at": "2026-02-03T10:00:00",
  "updated_at": "2026-02-03T10:00:00"
}
```

---

### 12. Get Claim
**Endpoint:** `GET /api/claims/{claim_id}`

---

### 13. Get Customer Claims
**Endpoint:** `GET /api/claims/customer/{customer_id}`

**Response:**
```json
[
  { claim object 1 },
  { claim object 2 }
]
```

---

### 14. Submit Claim
**Endpoint:** `POST /api/claims/{claim_id}/submit`

Changes status from `draft` to `submitted`

---

### 15. Assign Investigator
**Endpoint:** `POST /api/claims/{claim_id}/assign-investigator`

**Request:**
```json
{
  "investigator_id": "660e8400-e29b-41d4-a716-446655440001"
}
```

Changes status to `processing`

---

## Storage / Evidence Endpoints

### 16. Get Presigned Upload URL
**Endpoint:** `POST /api/storage/presign-upload`

**Request:**
```json
{
  "claim_id": "880e8400-e29b-41d4-a716-446655440003",
  "evidence_type": "photo",
  "filename": "accident_photo.jpg",
  "mime_type": "image/jpeg",
  "size_bytes": 2048576
}
```

**Response:**
```json
{
  "presigned_url": "https://s3.amazonaws.com/claimlens-evidence/claims/550e8400-e29b-41d4-a716-446655440000/880e8400-e29b-41d4-a716-446655440003/20260203_120000_accident_photo.jpg?AWSAccessKeyId=...",
  "storage_key": "claims/550e8400-e29b-41d4-a716-446655440000/880e8400-e29b-41d4-a716-446655440003/20260203_120000_accident_photo.jpg",
  "bucket": "claimlens-evidence",
  "expires_in": 3600
}
```

**Usage (in frontend):**
```javascript
// Upload file using presigned URL
const response = await fetch(presignedUrl, {
  method: 'PUT',
  headers: {
    'Content-Type': 'image/jpeg'
  },
  body: file
});
```

---

### 17. Confirm Evidence Upload
**Endpoint:** `POST /api/storage/{claim_id}/evidence/confirm`

**Query Parameters:**
- `storage_key` - The key returned from presign-upload
- `file_name` - Original filename
- `evidence_type` - Type of evidence (photo, video, invoice, etc.)
- `size` - File size in bytes

**Response:**
```json
{
  "id": "990e8400-e29b-41d4-a716-446655440004",
  "claim_id": "880e8400-e29b-41d4-a716-446655440003",
  "customer_id": "550e8400-e29b-41d4-a716-446655440000",
  "uploaded_by": "customer",
  "evidence_type": "photo",
  "file_name": "accident_photo.jpg",
  "file_extension": "jpg",
  "file_mime_type": "image/jpeg",
  "file_size_bytes": 2048576,
  "storage_provider": "s3",
  "storage_bucket": "claimlens-evidence",
  "storage_key": "claims/550e8400-e29b-41d4-a716-446655440000/880e8400-e29b-41d4-a716-446655440003/20260203_120000_accident_photo.jpg",
  "file_url": "https://s3.amazonaws.com/claimlens-evidence/...",
  "checksum_sha256": null,
  "created_at": "2026-02-03T10:00:00"
}
```

---

### 18. Get Claim Evidence
**Endpoint:** `GET /api/storage/{claim_id}/evidence`

Returns list of all evidence files for a claim with presigned download URLs

---

## Investigator Portal Endpoints

### 19. Get Investigator Dashboard
**Endpoint:** `GET /api/investigator-portal/dashboard/{investigator_id}`

**Response:**
```json
{
  "total_assigned_claims": 5,
  "pending_claims": 2,
  "approved_claims": 2,
  "rejected_claims": 1,
  "fraud_flagged_claims": 0,
  "assigned_claims": [
    {
      "id": "880e8400-e29b-41d4-a716-446655440003",
      "claim_number": "CLM-2026-000001",
      "claim_type": "accident",
      "status": "in_review",
      "incident_datetime": "2026-02-01T14:30:00",
      "incident_location_address": "Mumbai, India",
      "incident_description": "Vehicle collision",
      "customer_name": "John Doe",
      "customer_phone": "+91-9876543210",
      "policy_number": "POL-2024-001",
      "insurance_company_name": "Royal Sundaram",
      "created_at": "2026-02-03T10:00:00",
      "evidence_count": 3,
      "has_ai_report": true
    }
  ]
}
```

---

### 20. Get Claim Details for Investigator
**Endpoint:** `GET /api/investigator-portal/{investigator_id}/claims/{claim_id}/details`

**Response:**
```json
{
  "claim": { claim object },
  "customer": { customer object },
  "policy": { policy object },
  "evidence": [ evidence files ],
  "ai_report": { ai report object },
  "actions": [ investigator actions ]
}
```

---

### 21. Add Investigator Action
**Endpoint:** `POST /api/investigator-portal/{investigator_id}/claims/{claim_id}/actions`

**Request:**
```json
{
  "action_type": "approved",
  "action_reason": "All documents verified, no fraud indicators found",
  "action_metadata": {
    "reviewed_documents": ["invoice", "photos"],
    "verification_method": "manual"
  }
}
```

**Response:**
```json
{
  "id": "aa0e8400-e29b-41d4-a716-446655440005",
  "claim_id": "880e8400-e29b-41d4-a716-446655440003",
  "investigator_id": "660e8400-e29b-41d4-a716-446655440001",
  "action_type": "approved",
  "action_reason": "All documents verified, no fraud indicators found",
  "action_metadata": {
    "reviewed_documents": ["invoice", "photos"],
    "verification_method": "manual"
  },
  "created_at": "2026-02-03T10:00:00"
}
```

---

## Error Responses

### 404 Not Found
```json
{
  "detail": "Claim not found"
}
```

### 400 Bad Request
```json
{
  "detail": "Invalid input data"
}
```

### 403 Forbidden
```json
{
  "detail": "Access denied"
}
```

### 500 Internal Server Error
```json
{
  "detail": "Internal server error"
}
```

---

## Data Models

### ClaimStatus Enum
- `draft` - Claim created but not submitted
- `submitted` - Claim submitted by customer
- `processing` - Under investigation
- `in_review` - Being reviewed by investigator
- `need_more_info` - Waiting for additional information
- `approved` - Claim approved
- `rejected` - Claim rejected
- `fraud_flagged` - Flagged as potential fraud

### EvidenceType Enum
- `photo`
- `video`
- `invoice`
- `police_report`
- `other`

### AvailabilityStatus Enum
- `available`
- `busy`
- `offline`

---

## Testing

### Using cURL

```bash
# Request OTP
curl -X POST http://localhost:8000/api/auth/customer/request-otp \
  -H "Content-Type: application/json" \
  -d '{"email_or_phone": "john@example.com"}'

# Verify OTP (use OTP from console output or test value)
curl -X POST http://localhost:8000/api/auth/customer/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"email_or_phone": "john@example.com", "otp": "123456", "user_type": "customer"}'
```

### Using Python

```python
import httpx
import asyncio

async def test_auth():
    async with httpx.AsyncClient() as client:
        # Request OTP
        response = await client.post(
            "http://localhost:8000/api/auth/customer/request-otp",
            json={"email_or_phone": "john@example.com"}
        )
        print(response.json())
        
        # Verify OTP
        response = await client.post(
            "http://localhost:8000/api/auth/customer/verify-otp",
            json={
                "email_or_phone": "john@example.com",
                "otp": "123456",
                "user_type": "customer"
            }
        )
        tokens = response.json()
        print(tokens)

asyncio.run(test_auth())
```

---

## Rate Limiting

Not implemented yet. Recommended for production:
- OTP requests: 5 per 15 minutes per email
- API requests: 100 per minute per user
- File upload: 10GB per day per customer

---

## Pagination

List endpoints support pagination (to be implemented):
- Query parameters: `skip` (default: 0), `limit` (default: 20)
- Max limit: 100

---

## Filtering

List endpoints support filtering (to be implemented):
- Claims: by status, claim_type, customer_id
- Evidence: by evidence_type
- Investigators: by availability_status
