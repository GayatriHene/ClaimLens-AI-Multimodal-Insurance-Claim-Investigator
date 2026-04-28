# ClaimLens AI - Complete Integration Debugging Guide

## STATUS: ALL FIXES IMPLEMENTED ✅

This guide walks you through verifying that real database data is properly flowing from PostgreSQL → FastAPI Backend → Next.js Frontend.

---

## STEP 1: VERIFY DATABASE DATA

### Run SQL Queries

Execute the queries in [STEP1_DATABASE_VERIFICATION.sql](STEP1_DATABASE_VERIFICATION.sql) in your PostgreSQL client:

```bash
psql -h localhost -U postgres -d claimlens < STEP1_DATABASE_VERIFICATION.sql
```

**What to verify:**
- ✅ At least 1 customer exists
- ✅ At least 1 claim exists  
- ✅ Claims have `customer_id` matching a customer
- ✅ Claims have all required fields: `claim_number`, `status`, `incident_description`
- ✅ Claims are linked to policies and insurance companies

---

## STEP 2: VERIFY BACKEND ENDPOINT

### Endpoint: GET /api/customer/claims

**Location:** `claim-lens-ai-backend/app/api/routes/customer_dashboard.py`

**What it does:**
- Extracts `customer_id` from JWT token (Authorization header)
- Queries database: `SELECT * FROM claims WHERE customer_id = current_user_id`
- Returns JSON list of claims

**Logging:**
```python
print(f"[DEBUG] get_customer_claims: customer_id={customer_id}, status={status}")
print(f"[DEBUG] Found {len(claims)} claims for customer {customer_id}")
```

### Test the endpoint with curl:

```bash
# 1. Get access token (login first via frontend)
# Copy the JWT token from browser localStorage: localStorage.getItem('access_token')

# 2. Call the endpoint
curl -X GET "http://localhost:8000/api/customer/claims" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE" \
  -H "Content-Type: application/json"

# Expected response:
[
  {
    "id": "uuid-1",
    "claim_number": "CLM-2026-0001",
    "status": "submitted",
    "claim_type": "accident",
    "incident_datetime": "2025-12-15T10:00:00",
    "incident_description": "Car accident",
    ...
  }
]
```

### Debug with `/api/debug/my-id`:

```bash
curl -X GET "http://localhost:8000/api/debug/my-id" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE"

# Expected response:
{
  "status": "success",
  "current_user_id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "user_type": "customer"
}
```

### Debug with `/api/debug/claims-count`:

```bash
curl -X GET "http://localhost:8000/api/debug/claims-count" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE"

# Expected response:
{
  "status": "success",
  "customer_id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "claims_count": 3
}
```

### Debug with `/api/debug/my-claims`:

```bash
curl -X GET "http://localhost:8000/api/debug/my-claims" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE"

# Shows all claims in detail
{
  "status": "success",
  "customer_id": "...",
  "claims_count": 3,
  "claims": [
    {
      "id": "...",
      "claim_number": "CLM-2026-0001",
      "status": "submitted",
      ...
    }
  ]
}
```

---

## STEP 3: VERIFY AUTH TOKEN FLOW

### Frontend Login Saves JWT Token

**Location:** `claim-lens-ai-frontend/components/customer-login-form.tsx`

**Code:**
```typescript
// STEP 3: Save JWT token to localStorage
localStorage.setItem('access_token', tokenData.access_token)

// STEP 5: Save to Zustand store
const setUser = useAuthStore.getState().setUser
setUser({
  role: 'customer',
  fullName: profileData.full_name,
  phoneNumber: profileData.phone_number,
  email: profileData.email,
})
```

### Verify Token is Stored

**In Browser Console (F12):**

```javascript
// Check if JWT token exists
localStorage.getItem('access_token')
// Should output: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

// Decode token (optional)
const token = localStorage.getItem('access_token');
const payload = JSON.parse(atob(token.split('.')[1]));
console.log('User ID:', payload.sub);  // Should show UUID
console.log('Type:', payload.user_type);  // Should be 'customer'
```

### API Client Adds Token to Every Request

**Location:** `claim-lens-ai-frontend/src/lib/api.ts`

**Code:**
```typescript
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

**Verify in Browser Network Tab (F12):**
1. Open DevTools → Network tab
2. Load dashboard page
3. Look for request to `GET /api/customer/claims`
4. Click the request
5. Under Headers → Request Headers, verify:
   ```
   Authorization: Bearer eyJhbGciOi...
   ```

---

## STEP 4: VERIFY FRONTEND API CALLS

### Dashboard Page - Real API Calls

**Location:** `claim-lens-ai-frontend/app/app/customer/dashboard/page.tsx`

**Code:**
```typescript
import { getCustomerClaims, getCustomerProfile } from '@/lib/api'

useEffect(() => {
  async function fetchData() {
    try {
      const claimsData = await getCustomerClaims()
      setClaims(claimsData)
    } catch (err) {
      setError('Failed to load claims.')
    }
  }
  fetchData()
}, [])
```

### Claims Page - Real API Calls

**Location:** `claim-lens-ai-frontend/app/app/customer/claims/page.tsx`

**Code:**
```typescript
import { getCustomerClaims } from '@/lib/api'

useEffect(() => {
  const fetchClaims = async () => {
    const claimsData = await getCustomerClaims()
    setClaims(claimsData)
  }
  fetchClaims()
}, [])
```

**Verify in Console (F12):**
```javascript
// When page loads, you should see:
[DASHBOARD] Fetching customer claims from API...
[DASHBOARD] Received claims: Array(3)
  0: {id: "...", claim_number: "CLM-2026-0001", status: "submitted", ...}
  1: {id: "...", claim_number: "CLM-2026-0002", status: "processing", ...}
  2: {id: "...", claim_number: "CLM-2026-0003", status: "approved", ...}
```

---

## STEP 5: VERIFY AUTH USER ID MATCHING

### Common Bug: Token User ID ≠ DB Customer ID

**Scenario:**
- JWT token says user ID is `A`
- Database customer record ID is `B`
- Claims belong to customer `B`
- Backend queries WHERE customer_id = `A`
- Result: No claims found!

### Debug Steps:

#### 1. Get Token User ID

```javascript
// In browser console
const token = localStorage.getItem('access_token');
const payload = JSON.parse(atob(token.split('.')[1]));
console.log('Token User ID:', payload.sub);
```

#### 2. Get DB Customer ID

**Call backend endpoint:**
```bash
curl -X GET "http://localhost:8000/api/debug/my-id" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE"

# Should match the token.sub above
```

#### 3. Verify They Match

**In Browser Console:**
```javascript
// Compare the two
const token = localStorage.getItem('access_token');
const payload = JSON.parse(atob(token.split('.')[1]));
const tokenId = payload.sub;

// Check backend
fetch('http://localhost:8000/api/debug/my-id', {
  headers: { Authorization: `Bearer ${token}` }
}).then(r => r.json()).then(data => {
  console.log('Match?', tokenId === data.current_user_id);
});
```

### If They Don't Match:

**Issue:** Login endpoint not returning correct customer ID

**Fix Location:** `claim-lens-ai-backend/app/api/routes/auth.py`

```python
# In customer_verify_otp endpoint:
access_token = create_access_token(
    {"sub": str(customer.id), "type": "customer"}  # MUST be customer.id from DB
)
```

---

## STEP 6: CHECK ENVIRONMENT VARIABLES

### Frontend .env Configuration

**File:** `claim-lens-ai-frontend/.env.local` (or create if missing)

**Required:**
```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

**Verify in Browser Console:**
```javascript
console.log(process.env.NEXT_PUBLIC_API_URL);
// Should output: "http://localhost:8000"
```

**If wrong URL:**
1. Update `.env.local`
2. Restart dev server: `npm run dev`
3. Hard refresh browser: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)

---

## STEP 7: VERIFY BACKEND RESPONSE STRUCTURE

### Expected Response Format

**GET /api/customer/claims:**

```json
[
  {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "claim_number": "CLM-2026-0001",
    "status": "submitted",
    "claim_type": "accident",
    "incident_datetime": "2025-12-15T10:00:00",
    "incident_description": "Car accident on highway",
    "location_address": "Highway 1, Mumbai",
    "location_lat": 19.0760,
    "location_lng": 72.8777,
    "evidence_count": 2,
    "evidence": [],
    "assigned_investigator": null,
    "ai_report": null,
    "submitted_at": "2025-12-15T14:30:00",
    "processing_started_at": null,
    "in_review_at": null,
    "decided_at": null,
    "decision_reason": null,
    "created_at": "2025-12-15T14:30:00",
    "updated_at": "2025-12-15T14:30:00"
  }
]
```

### Verify in Network Tab

1. Open F12 → Network
2. Click on `/api/customer/claims` request
3. Go to Response tab
4. Verify structure matches above

---

## STEP 8: COMPLETE DATA FLOW

```
1. User Login
   ↓
2. Frontend receives JWT token
   localStorage.setItem('access_token', token)
   ↓
3. User navigates to /app/customer/dashboard
   ↓
4. Dashboard component mounts, useEffect runs
   ↓
5. Calls getCustomerClaims() from API client
   ↓
6. API client interceptor adds header:
   Authorization: Bearer <token>
   ↓
7. Request sent: GET /api/customer/claims
   ↓
8. Backend receives request, extracts JWT
   ↓
9. Backend decodes token, gets customer_id from "sub"
   ↓
10. Backend queries: SELECT * FROM claims WHERE customer_id = <extracted_id>
    ↓
11. Database returns 3 claims (example)
    ↓
12. Backend returns JSON response
    ↓
13. Frontend receives claims array
    ↓
14. Dashboard displays KPI cards with real counts
    ↓
15. User sees:
    - Active Claims: 3
    - Pending Review: 1
    - Approved: 1
    - Total: 3
```

---

## TROUBLESHOOTING

### Issue: "No claims found" message

**Checklist:**

1. ✅ Database has claims
   ```bash
   # In psql:
   SELECT COUNT(*) FROM claim;
   ```

2. ✅ JWT token saved in localStorage
   ```javascript
   // In browser console:
   localStorage.getItem('access_token')
   // Should NOT be null
   ```

3. ✅ Token contains valid user ID
   ```javascript
   const token = localStorage.getItem('access_token');
   const payload = JSON.parse(atob(token.split('.')[1]));
   console.log(payload.sub);
   // Should be a UUID
   ```

4. ✅ Token user ID matches DB customer ID
   ```bash
   curl -X GET "http://localhost:8000/api/debug/my-claims" \
     -H "Authorization: Bearer YOUR_TOKEN"
   ```

5. ✅ API endpoint called with token
   ```javascript
   // In browser console Network tab:
   // Find GET /api/customer/claims
   // Check Headers for: Authorization: Bearer ...
   ```

6. ✅ Backend returning claims (not empty array)
   ```bash
   # Check backend logs:
   # Should see: [DEBUG] Found 3 claims for customer ...
   ```

### Issue: 401 Unauthorized

**Cause:** Token not sent or expired

**Fix:**
```javascript
// Check token exists:
localStorage.getItem('access_token')

// If empty: Need to login again
// If expired: Login again or implement refresh token
```

### Issue: CORS Error

**Cause:** Frontend and backend on different origins

**Fix:** Backend has CORS configured:
```python
# In app/main.py:
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=settings.CORS_ALLOW_CREDENTIALS,
    allow_methods=settings.CORS_ALLOW_METHODS,
    allow_headers=settings.CORS_ALLOW_HEADERS,
)
```

Check `app/core/config.py` for CORS_ORIGINS.

---

## QUICK TEST COMMANDS

### 1. Check Database
```bash
psql -h localhost -U postgres -d claimlens -c "SELECT COUNT(*) FROM claim;"
```

### 2. Check Backend Health
```bash
curl http://localhost:8000/health
```

### 3. Test API Endpoint (with token)
```bash
TOKEN=$(curl -s -X POST http://localhost:8000/api/auth/customer/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"email_or_phone":"john@example.com","otp":"123456"}' | jq -r '.access_token')

curl -X GET "http://localhost:8000/api/customer/claims" \
  -H "Authorization: Bearer $TOKEN"
```

### 4. Test Frontend
```bash
# From frontend directory:
npm run dev
# Visit: http://localhost:3000/auth/customer
# Login → Dashboard
# Check browser console for logs
```

---

## FILES MODIFIED

✅ **Backend:**
- `app/api/routes/customer_dashboard.py` - Already has logging
- `app/api/routes/debug.py` - Debug endpoints exist
- `app/core/security.py` - JWT extraction works

✅ **Frontend:**
- `app/app/customer/dashboard/page.tsx` - Uses real API
- `app/app/customer/claims/page.tsx` - Uses real API (NOW FIXED)
- `src/lib/api.ts` - API client configured
- `components/customer-login-form.tsx` - Saves JWT token

---

## NEXT STEPS

1. ✅ Run SQL verification queries → Confirm database has data
2. ✅ Test `/api/debug/my-claims` → Confirm backend returns claims
3. ✅ Check localStorage JWT → Confirm token saved
4. ✅ Visit dashboard → Verify real claims displayed
5. ✅ Check browser Network tab → Verify Authorization header present
6. 📊 Monitor backend logs → See [DEBUG] messages

---

**Status:** All code is in place. Just verify the data flow with steps above.
