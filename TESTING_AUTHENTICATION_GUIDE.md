# 🧪 TESTING AUTHENTICATION FLOW

## Current Status ✅
- **Backend**: Running on http://127.0.0.1:8000
- **Frontend**: Running on http://localhost:3000
- **Database**: PostgreSQL connected
- **CORS**: Configured for both localhost and 127.0.0.1

---

## 📝 Test Case 1: Customer Login

### Step 1: Navigate to Customer Login
- URL: http://localhost:3000/auth/customer
- Expected: Login form loads

### Step 2: Fill in Login Form
Use these test credentials:
```
Full Name: John Doe
Phone Number: 9876543210
OTP: 123456  (any 6 digits for demo)
```

### Step 3: Click "Request OTP"
- Expected Response: 
  - Status: ✅ 200 OK
  - Message: "OTP sent successfully"
  - Backend logs: `POST /api/auth/customer/request-otp 200 OK`

### Step 4: Enter OTP and Click "Login"
- The frontend now sends:
  ```json
  {
    "email_or_phone": "9876543210",
    "otp": "123456",
    "user_type": "customer"  // ✅ THIS IS THE FIX!
  }
  ```
- Expected Response:
  - Status: ✅ 200 OK (was 422 before the fix)
  - Response: JWT access token
  - Browser: Redirect to dashboard
  - Backend logs: `POST /api/auth/customer/verify-otp 200 OK`

---

## 📝 Test Case 2: Customer Registration

### Step 1: Navigate to Registration
- URL: http://localhost:3000/auth/customer (look for signup button)

### Step 2: Fill in Registration Form
```
Full Name: Jane Smith
Date of Birth: 1990-05-15
Address: 123 Main St, City, State 12345
Email: jane@example.com
Phone: 9876543211
Insurance Company: Select from dropdown
Policy Number: POL-001
OTP: 123456
```

### Step 3: Expected Flow
1. **Register** → `POST /api/auth/customer/register` → 200/201
2. **Request OTP** → `POST /api/auth/customer/request-otp` → 200
3. **Verify OTP** → `POST /api/auth/customer/verify-otp` → 200 ✅ (now fixed!)
4. **Redirect** → Dashboard with JWT token

---

## 📝 Test Case 3: API Endpoints

### Check API Documentation
- URL: http://127.0.0.1:8000/docs
- Should show Swagger UI with all endpoints

### Test Verify OTP Endpoint Directly
Using curl or Postman:
```bash
curl -X POST http://127.0.0.1:8000/api/auth/customer/verify-otp \
  -H "Content-Type: application/json" \
  -d '{
    "email_or_phone": "test@example.com",
    "otp": "123456",
    "user_type": "customer"
  }'
```

Expected Response (200 OK):
```json
{
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "token_type": "bearer",
  "refresh_token": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}
```

---

## 🔍 Troubleshooting

### Issue: 422 Unprocessable Entity Error
**Cause**: Missing `user_type` field in OTP verification request  
**Status**: ✅ FIXED in frontend forms  
**Solution**: All 4 frontend forms now include `user_type: 'customer'` or `user_type: 'investigator'`

### Issue: CORS Error
**Cause**: Backend not allowing frontend origin  
**Status**: ✅ FIXED  
**Solution**: Updated CORS_ORIGINS to include both localhost and 127.0.0.1

### Issue: Backend not found (ModuleNotFoundError)
**Cause**: Running command from wrong directory (ClaimLens-AI instead of claim-lens-ai-backend)  
**Status**: ✅ FIXED  
**Solution**: Always run from `claim-lens-ai-backend` directory

### Issue: Connection refused
**Cause**: Backend not running  
**Status**: Check with this command:
```bash
netstat -ano | findstr :8000
```
Or restart backend:
```bash
cd claim-lens-ai-backend
python -m uvicorn app.main:app --reload
```

---

## 📊 What Was Changed

### Frontend Components (4 files)
1. ✅ `customer-login-form.tsx` - Added `user_type: 'customer'`
2. ✅ `customer-registration-form.tsx` - Full API integration + `user_type: 'customer'`
3. ✅ `investigator-login-form.tsx` - Full API integration + `user_type: 'investigator'`
4. ✅ `investigator-registration-form.tsx` - Full API integration + `user_type: 'investigator'`

### Backend Configuration
1. ✅ `app/core/config.py` - CORS_ORIGINS updated to include 127.0.0.1 variants

---

## 🎯 Next Steps After Testing

1. ✅ Verify authentication works (login/signup)
2. Create test insurance claims
3. Test claim status tracking
4. Verify data persistence in PostgreSQL
5. Test investigator dashboard
6. Test claim assignment workflow
7. Test evidence file uploads
8. Test AI report generation

---

## 📞 Support

If you encounter errors:

1. **Check backend logs** (terminal where server is running)
2. **Check browser console** (F12 → Console tab)
3. **Check network tab** (F12 → Network tab, look at requests/responses)
4. **Verify database** (pgAdmin: http://localhost:5050)

All 4 authentication forms are now properly configured and should work! 🎉
