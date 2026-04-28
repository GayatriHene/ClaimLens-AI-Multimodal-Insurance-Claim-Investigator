# 🎯 VISUAL FIX REFERENCE - Before & After

---

## THE PROBLEM: "No claims found" on Dashboard

```
┌─────────────────────────────────────────────────┐
│  Customer Dashboard                              │
├─────────────────────────────────────────────────┤
│                                                  │
│  "No claims found"  ❌                           │
│                                                  │
│  BUT Database contains:                          │
│  - 3 real claims                                 │
│  - Proper customer associations                  │
│  - Real investigator assignments                 │
│                                                  │
└─────────────────────────────────────────────────┘
```

---

## WHY IT WAS BROKEN

### BEFORE (Mock Authentication)

```
┌─────────────┐
│   Frontend  │
│   Login     │
└──────┬──────┘
       │
       ├─→ setTimeout(1000)  ❌ FAKE
       │
       ├─→ Create fake user
       │
       ├─→ Save to localStorage ❌ NO JWT TOKEN
       │
       └─→ Redirect to dashboard
            │
            ├─→ getCustomerClaims() called
            │
            ├─→ API Client adds header: Authorization: Bearer <undefined>
            │
            ├─→ Backend rejects: 401 Unauthorized
            │
            └─→ Dashboard shows "No claims"
```

### BACKEND PERSPECTIVE

```
Request: GET /api/customer/claims
Headers: Authorization: Bearer undefined  ❌

Backend:
  try:
    token = "Bearer undefined"
    payload = jwt.decode(token)  ❌ FAILS
  except:
    raise HTTPException(401, "Invalid token")
```

---

## THE SOLUTION: Real API Authentication

### AFTER (Real Authentication with JWT)

```
┌─────────────┐
│   Frontend  │
│   Login     │
└──────┬──────┘
       │
       ├─→ POST /api/auth/customer/request-otp ✅ REAL
       │    └─→ Backend generates OTP
       │
       ├─→ User enters OTP
       │
       ├─→ POST /api/auth/customer/verify-otp ✅ REAL
       │    └─→ Backend validates OTP
       │    └─→ Creates JWT with customer_id
       │    └─→ Returns access_token
       │
       ├─→ Save to localStorage ✅ FIXED
       │    localStorage.setItem('access_token', token)
       │
       ├─→ GET /api/customer/me ✅ WITH TOKEN
       │    Authorization: Bearer eyJ0eX...
       │
       ├─→ Save user to Zustand store
       │
       └─→ Redirect to dashboard
            │
            ├─→ useEffect calls getCustomerClaims()
            │
            ├─→ API Client adds header: Authorization: Bearer eyJ0eX... ✅
            │
            ├─→ Backend extracts customer_id from JWT ✅
            │
            ├─→ Queries: SELECT * FROM claims WHERE customer_id = extracted_id ✅
            │
            ├─→ Returns [claim1, claim2, claim3] ✅
            │
            └─→ Dashboard displays 3 real claims ✅
```

### BACKEND PERSPECTIVE (AFTER)

```
Request: GET /api/customer/claims
Headers: Authorization: Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9... ✅

Backend:
  token = "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."
  
  payload = jwt.decode(token, SECRET_KEY)  ✅
  # payload = {"sub": "1360ade1-acb8-4c91-bb7a-58f606a1d6e2", "type": "customer"}
  
  customer_id = payload.get("sub")
  # customer_id = "1360ade1-acb8-4c91-bb7a-58f606a1d6e2"
  
  claims = db.query(Claim).filter(Claim.customer_id == customer_id).all()
  # returns [claim1, claim2, claim3]
  
  return claims  ✅
```

---

## CODE CHANGES VISUALIZATION

### Change 1: Login Form

```typescript
// ❌ BEFORE
const handleSubmit = async (e: React.FormEvent) => {
  // Simulate API call
  await new Promise((resolve) => setTimeout(resolve, 1000))
  
  // Create fake user
  setUser({
    role: 'customer',
    fullName: formData.fullName,
  })
  
  // NO JWT TOKEN SAVED!
  
  router.push('/app/customer/dashboard')
}

// ✅ AFTER
const handleSubmit = async (e: React.FormEvent) => {
  // 1. Request OTP
  const otpResponse = await fetch(`${apiUrl}/auth/customer/request-otp`, {
    method: 'POST',
    body: JSON.stringify({ email_or_phone: email })
  })
  
  // 2. Verify OTP and get token
  const tokenResponse = await fetch(`${apiUrl}/auth/customer/verify-otp`, {
    method: 'POST',
    body: JSON.stringify({ 
      email_or_phone: email,
      otp: formData.otp 
    })
  })
  
  const tokenData = await tokenResponse.json()
  const accessToken = tokenData.access_token
  
  // 3. SAVE JWT TOKEN ⭐
  localStorage.setItem('access_token', accessToken)
  
  // 4. Fetch real profile
  const profileResponse = await fetch(`${apiUrl}/customer/me`, {
    headers: { 'Authorization': `Bearer ${accessToken}` }
  })
  
  const profileData = await profileResponse.json()
  
  // 5. Save to store
  setUser({
    role: 'customer',
    fullName: profileData.full_name,
    email: profileData.email,
  })
  
  router.push('/app/customer/dashboard')
}
```

### Change 2: Create .env.local

```diff
# ❌ BEFORE
(file did not exist)

# ✅ AFTER
+ NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

---

## AUTHENTICATION TOKEN FLOW

```
┌──────────────────────────────────────────────────────────────────┐
│                    JWT TOKEN LIFECYCLE                            │
└──────────────────────────────────────────────────────────────────┘

1. LOGIN
   ┌─────────────────────────────────────┐
   │ POST /api/auth/customer/verify-otp  │
   ├─────────────────────────────────────┤
   │ Request:                            │
   │ {                                   │
   │   "email_or_phone": "john@...",    │
   │   "otp": "123456"                  │
   │ }                                   │
   │                                     │
   │ Response:                           │
   │ {                                   │
   │   "access_token": "eyJ0eX...",     │
   │   "token_type": "bearer"            │
   │ }                                   │
   └─────────────────────────────────────┘
                    │
                    ↓
2. SAVE TOKEN
   ┌──────────────────────────────────────┐
   │ localStorage.setItem(                │
   │   'access_token',                    │
   │   'eyJ0eX...'                        │
   │ )                                    │
   └──────────────────────────────────────┘
                    │
                    ↓
3. API REQUEST
   ┌──────────────────────────────────────┐
   │ GET /api/customer/claims             │
   │ Headers: {                           │
   │   Authorization: "Bearer eyJ0eX..."  │
   │ }                                    │
   └──────────────────────────────────────┘
                    │
                    ↓
4. BACKEND VALIDATION
   ┌──────────────────────────────────────┐
   │ Extract token from header            │
   │ Decode JWT using SECRET_KEY          │
   │ Get customer_id from "sub" claim     │
   │ Validate token expiry (30 min)       │
   └──────────────────────────────────────┘
                    │
                    ├─→ ✅ Valid → Proceed
                    ├─→ ❌ Expired → 401
                    ├─→ ❌ Invalid → 401
                    └─→ ❌ Missing → 401
                    │
                    ↓
5. DATABASE QUERY
   ┌──────────────────────────────────────┐
   │ SELECT * FROM claims                 │
   │ WHERE customer_id = 'extracted_id'   │
   └──────────────────────────────────────┘
                    │
                    ↓
6. RESPONSE
   ┌──────────────────────────────────────┐
   │ [                                    │
   │   {claim_number, status, ...},       │
   │   {claim_number, status, ...},       │
   │   {claim_number, status, ...}        │
   │ ]                                    │
   └──────────────────────────────────────┘
```

---

## BROWSER STORAGE VISUALIZATION

### Before (Broken)

```
Local Storage: claimlens-auth-store
├─ user: {
│   ├─ role: "customer"
│   ├─ fullName: "John Doe"
│   └─ phoneNumber: "9876543210"
│   └─ ❌ NO ACCESS_TOKEN
└─ (no access_token key)

Result:
  API requests sent without Authorization header
  Backend returns 401 Unauthorized
  Dashboard shows "No claims"
```

### After (Fixed)

```
Local Storage: claimlens-auth-store
├─ user: {
│   ├─ role: "customer"
│   ├─ fullName: "John Doe"
│   ├─ email: "john@example.com"
│   └─ phoneNumber: "9876543210"
│   └─ ✅ USER DATA POPULATED
└─ access_token
   └─ "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..." ✅

Result:
  API requests sent with: Authorization: Bearer <token>
  Backend validates token, extracts customer_id
  Backend returns 3 real claims
  Dashboard displays claims
```

---

## DATABASE VALIDATION

### SQL Verification

```sql
-- Check customer exists
SELECT id, full_name, email FROM customers 
WHERE email = 'john@example.com';

-- Check customer has claims
SELECT id, claim_number, status FROM claims 
WHERE customer_id = '1360ade1-acb8-4c91-bb7a-58f606a1d6e2';

-- Result:
-- | id | claim_number | status |
-- |----|------|---------|
-- | ... | CLM-2026-0001 | SUBMITTED |
-- | ... | CLM-2026-0002 | IN_REVIEW |
-- | ... | CLM-2026-0003 | APPROVED |
```

---

## COMPLETE FLOW DIAGRAM

```
┌──────────────────────────────────────────────────────────────────────┐
│                        COMPLETE DATA FLOW                             │
└──────────────────────────────────────────────────────────────────────┘

USER ACTIONS          FRONTEND                 BACKEND              DATABASE
    │                   │                        │                      │
    ├─ Login ──────────→ Request OTP ───────────→ Generate OTP ───────→ (store in memory)
    │                   │                        │
    ├─ Receive OTP ←────┤                    Return OTP
    │
    ├─ Enter OTP ──────→ Verify OTP ────────────→ Validate OTP
    │                   │                        │
    │                   ←──── JWT Token ────────┤ Create JWT with
    │                   │                        │ customer_id
    │              Save to localStorage ✅
    │                   │
    │   Go to Dashboard │
    │                   │ useEffect mounted
    │                   ├─ Call getCustomerClaims()
    │                   │  Add Authorization header
    │                   │  Send GET /api/customer/claims ─→ Extract token
    │                   │                                  ├─ Decode JWT
    │                   │                                  ├─ Get customer_id
    │                   │  Return JSON array ←────────────┤ Query database ──→ SELECT * FROM claims
    │                   │                                  │                  WHERE customer_id = ?
    │   View Dashboard  │                                  │
    │   ↓              │                                   │ ← Return rows
    │ ┌─────────────┐  │ ← Render table with data        │
    │ │ 3 Real      │  │                                   │
    │ │ Claims ✅   │  │                                   │
    │ └─────────────┘  │                                   │
    │                   │                                   │
    
SUCCESS: Dashboard shows real data from database!
```

---

## KEY TAKEAWAY

### The Core Issue
The frontend was creating a fake user and NOT saving the JWT token, so API requests couldn't authenticate with the backend.

### The Core Fix
1. Call real backend authentication endpoints
2. Get JWT token from response
3. Save token to localStorage
4. Let API client automatically include token in all requests
5. Backend validates token and returns real data

### Security Impact
✅ Multi-tenant isolation maintained
✅ JWT expiry enforced (30 minutes)
✅ Invalid tokens rejected
✅ Customer can only see own claims

---

*Generated: February 22, 2026*
