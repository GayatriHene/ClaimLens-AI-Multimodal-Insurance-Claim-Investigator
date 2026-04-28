# OTP Flow Debugging Guide

## Current Issue: "Invalid OTP" Error

The frontend is getting "Invalid OTP" error when trying to verify the OTP after registration.

## Root Cause Analysis

The issue is likely one of these:

1. **OTP mismatch between request and verify** - The OTP generated in `request-otp` doesn't match what's sent in `verify-otp`
2. **Frontend sending hardcoded OTP** - The frontend code has `otp: formData.otp || '123456'` which defaults to '123456'
3. **Type mismatch** - OTP is being compared as different types (string vs int)
4. **Key mismatch** - The email/phone might not match between request and verify

## Changes Made

### Backend Changes (`app/api/routes/auth.py`)

#### 1. Added logging to `request-otp` endpoint:
```python
print(f"[REQUEST-OTP] Email/Phone: {request.email_or_phone}")
print(f"[REQUEST-OTP] Generated OTP: {otp} (stored for key: {request.email_or_phone})")
```

#### 2. Added comprehensive logging to `verify-otp` endpoint:
```python
print(f"[VERIFY-OTP] Email: {request.email_or_phone}")
print(f"[VERIFY-OTP] Received OTP: {request.otp} (type: {type(request.otp).__name__})")
print(f"[VERIFY-OTP] Stored OTPs keys: {list(otps_store.keys())}")
print(f"[VERIFY-OTP] Stored OTP: {stored_otp} (type: {type(stored_otp).__name__})")
print(f"[VERIFY-OTP] OTP Match: {str(stored_otp) == str(request.otp)}")
```

#### 3. Fixed type comparison:
```python
# Always compare as strings
if str(stored_otp) != str(request.otp):
```

### Frontend Changes (`customer-registration-form.tsx`)

#### Added comprehensive console logging:
```tsx
console.log('[REGISTER] OTP value:', formData.otp)
console.log('[REGISTER] OTP type:', typeof formData.otp)
console.log('[REGISTER] Request payload:', JSON.stringify({...}))
```

## Next Steps to Debug

### Step 1: Check Browser Console
When submitting the OTP verification form, look for:
```
[REGISTER] OTP value: <the_otp_entered>
[REGISTER] OTP type: string
[REGISTER] Request payload: {...}
```

### Step 2: Check Backend Terminal
Look for output like:
```
[REQUEST-OTP] Email/Phone: test@example.com
[REQUEST-OTP] Generated OTP: 123456
[VERIFY-OTP] Email: test@example.com
[VERIFY-OTP] Received OTP: 123456 (type: str)
[VERIFY-OTP] Stored OTP: 123456 (type: str)
[VERIFY-OTP] OTP Match: True
```

### Step 3: Identify Issues
- If "Stored OTPs keys" is empty → OTP request never happened
- If email/phone doesn't match → Typo in one of the forms
- If types don't match → Need type conversion
- If values don't match → Frontend is sending wrong OTP value

## Testing Flow

1. **Start backend server** with logging visible
2. **Open browser DevTools** (F12) → Console tab
3. **Fill registration form** with test data
4. **Watch both console and backend terminal** during submission
5. **Report what logs you see** in each location

## Common Issues to Check

### Issue 1: Frontend Sending Default OTP
**Problem**: `otp: formData.otp || '123456'` means if formData.otp is empty, it sends '123456'
**Solution**: Remove the default and require actual OTP input
**Status**: Need to verify formData.otp is being captured from OTP input field

### Issue 2: Email Typo Between Requests
**Problem**: If request-otp uses one email and verify-otp uses another, OTP won't be found
**Example**: 
- Request: `test@example.com`
- Verify: `test@example.com ` (with space)
**Solution**: Check the email field is consistent

### Issue 3: OTP Not Persisting
**Problem**: `otps_store` is in-memory dict - if server restarts, OTPs are lost
**Current**: Server is running, OTPs should persist during session

## Database Check (Optional)

Run in PostgreSQL:
```sql
SELECT * FROM customers ORDER BY created_at DESC LIMIT 5;
```

Check if your test customer was created successfully.

## Files Modified

- `claim-lens-ai-backend/app/api/routes/auth.py` - Added logging
- `claim-lens-ai-frontend/components/customer-registration-form.tsx` - Added logging

## Next Action

1. Restart backend server
2. Open DevTools in browser
3. Try registration again with a test email
4. Copy the logs from both terminal and console
5. Share what you see - that will pinpoint the exact issue
