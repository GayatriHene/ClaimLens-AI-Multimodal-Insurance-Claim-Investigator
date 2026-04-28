# ClaimLens AI - Real-Time Data Sync Implementation Guide

## Overview

This guide details the complete implementation for replacing mock data with live database data and implementing real-time updates in ClaimLens AI.

---

## ✅ What Has Been Implemented

### Backend Changes

#### 1. New Route Modules

**`app/api/routes/customer_dashboard.py`**
- `GET /api/customer/me` - Get authenticated customer profile with statistics
- `GET /api/customer/claims` - Get all claims for customer (with status filtering)
- `GET /api/customer/claims/{claim_id}` - Get detailed claim view
- `GET /api/customer/claims/{claim_id}/investigator` - Get assigned investigator

**`app/api/routes/investigator_dashboard.py`**
- `GET /api/investigator/me` - Get investigator profile with statistics
- `GET /api/investigator/claims/assigned` - Get assigned claims (with filtering)
- `GET /api/investigator/claims/{claim_id}` - Get claim detail for investigator

**`app/api/routes/investigator_selection.py`**
- `GET /api/companies/{company_id}/investigators` - Filter investigators by company
- `GET /api/policies/{policy_id}/recommended-investigator` - Get recommended investigator
- `GET /api/investigators/available` - Get available investigators by company

**`app/api/websocket.py`**
- `WebSocket /ws/claims/{claim_id}` - Real-time claim updates
- Helper functions for broadcasting events

#### 2. API Features

- ✅ Proper foreign key joins (customer → claims → investigator)
- ✅ Multi-tenant filtering (customer only sees own claims)
- ✅ Company-based investigator filtering
- ✅ Real-time WebSocket with fallback to polling
- ✅ Structured event types for claim updates
- ✅ Pagination and sorting support

### Frontend Changes

#### 1. API Client Layer (`src/lib/api.ts`)

TypeScript client with functions:
- `getCustomerProfile(customerId)` - Fetch customer data
- `getCustomerClaims(customerId, status?, limit, offset)` - Fetch claims
- `getCustomerClaimDetail(customerId, claimId)` - Fetch claim details
- `getCompanyInvestigators(companyId, sort, limit, offset)` - Get investigators
- `getRecommendedInvestigator(customerId, policyId)` - Get recommended investigator
- `getInvestigatorProfile(investigatorId)` - Fetch investigator data
- `getInvestigatorAssignedClaims(investigatorId, status?)` - Fetch assigned claims
- `connectToClaimUpdates(claimId, userId, userType, onMessage)` - WebSocket connection
- `pollClaimStatus(customerId, claimId, onUpdate, interval)` - Polling fallback

#### 2. React Hooks (`src/hooks/useClaimRealtime.ts`)

- `useClaimRealtime(claimId, userId, userType)` - Real-time claim updates with WebSocket
- `useClaimPolling(customerId, claimId, interval, userType)` - Polling-based updates
- `useCustomerClaims(customerId, status)` - Fetch customer's claims
- `useInvestigatorClaims(investigatorId, status)` - Fetch investigator's claims
- `useCompanyInvestigators(companyId, sort)` - Fetch company investigators

#### 3. Updated Components

- `dashboard-updated.tsx` - Customer dashboard with live claims data
- `detail-updated.tsx` - Claim detail with real-time status updates

---

## 🚀 Integration Steps

### Step 1: Update Backend Models (if needed)

Check that `Claim` model includes timestamp fields:

```python
# app/models/__init__.py
class Claim(Base):
    __tablename__ = "claims"
    
    # ... existing fields ...
    
    # Timeline fields (should already exist)
    submitted_at: Mapped[Optional[datetime]] = mapped_column(DateTime)
    processing_started_at: Mapped[Optional[datetime]] = mapped_column(DateTime)
    in_review_at: Mapped[Optional[datetime]] = mapped_column(DateTime)
    decided_at: Mapped[Optional[datetime]] = mapped_column(DateTime)
```

If missing, add these fields and create a migration.

### Step 2: Update Claim Service to Trigger Events

Modify `app/services/claim.py` to broadcast WebSocket events:

```python
# In claim service methods that update status
from app.api.websocket import notify_claim_status_change

async def update_claim_status(self, db: AsyncSession, claim_id: UUID, new_status: str, reason: str = None):
    # ... existing logic ...
    claim.status = new_status
    claim.updated_at = datetime.utcnow()
    
    # Set appropriate timestamp
    if new_status == "submitted":
        claim.submitted_at = datetime.utcnow()
    elif new_status == "processing":
        claim.processing_started_at = datetime.utcnow()
    elif new_status == "in_review":
        claim.in_review_at = datetime.utcnow()
    elif new_status in ["approved", "rejected"]:
        claim.decided_at = datetime.utcnow()
    
    await db.commit()
    
    # Broadcast event
    await notify_claim_status_change(
        claim_id=str(claim_id),
        old_status=old_status,
        new_status=new_status,
        reason=reason,
        investigator_name=investigator_name
    )
```

### Step 3: Add Environment Variables

Add to `.env`:

```env
# Frontend API Configuration
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api

# WebSocket Configuration (optional)
NEXT_PUBLIC_WS_URL=ws://127.0.0.1:8000
```

### Step 4: Update Frontend Components

Replace mock data components with real data:

#### Example: Customer Dashboard

```typescript
// Before: Using mock data
const mockClaims = [
  { id: '1', claim_number: 'CLM-001', status: 'submitted', ... },
  ...
];

// After: Using API
import { useCustomerClaims } from '@/hooks/useClaimRealtime';

export default function CustomerDashboard() {
  const { user } = useAuthStore();
  const { claims, isLoading } = useCustomerClaims(user?.id);
  
  return (
    // Render real claims
  );
}
```

#### Example: Claim Detail with Real-Time Updates

```typescript
import { useClaimRealtime } from '@/hooks/useClaimRealtime';

export default function ClaimDetail() {
  const { claim, event, isConnected } = useClaimRealtime(claimId, userId, 'customer');
  
  return (
    <>
      <StatusBadge status={claim?.status} />
      {isConnected && <p>Live updates enabled</p>}
      {event && <UpdateAlert event={event} />}
    </>
  );
}
```

### Step 5: Update Investigator Selection UI

```typescript
import { useCompanyInvestigators, getRecommendedInvestigator } from '@/lib/api';

export function InvestigatorSelector({ policyId, companyId, customerId }) {
  const { investigators } = useCompanyInvestigators(companyId);
  const [recommended, setRecommended] = useState(null);

  useEffect(() => {
    getRecommendedInvestigator(customerId, policyId).then(setRecommended);
  }, [policyId]);

  return (
    <div>
      {recommended && (
        <div className="bg-blue-50 p-4 mb-4">
          <p className="font-semibold">Recommended: {recommended.full_name}</p>
          <p className="text-sm">{recommended.recommended_reason}</p>
        </div>
      )}
      
      <select onChange={(e) => onSelect(e.target.value)}>
        <option value="">Select an investigator</option>
        {investigators.map(inv => (
          <option key={inv.id} value={inv.id}>
            {inv.full_name} - {inv.company_name} (⭐ {inv.rating})
          </option>
        ))}
      </select>
    </div>
  );
}
```

---

## 🔧 Testing the Implementation

### Test 1: Verify Backend Endpoints

```bash
# Get customer profile
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://127.0.0.1:8000/api/customer/me?customer_id=YOUR_CUSTOMER_ID

# Get customer claims
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://127.0.0.1:8000/api/customer/claims?customer_id=YOUR_CUSTOMER_ID

# Get investigators for company
curl http://127.0.0.1:8000/api/companies/COMPANY_ID/investigators?sort=rating
```

### Test 2: Test WebSocket Real-Time Updates

```javascript
// In browser console
const ws = new WebSocket(
  `ws://127.0.0.1:8000/ws/claims/CLAIM_ID?user_id=CUSTOMER_ID&user_type=customer`
);

ws.onmessage = (event) => {
  console.log('Received:', JSON.parse(event.data));
};

ws.onopen = () => {
  console.log('Connected!');
};
```

### Test 3: Trigger a Status Update

```bash
# Update claim status and see WebSocket receive event
curl -X PUT http://127.0.0.1:8000/api/claims/CLAIM_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"status": "in_review"}'

# Check WebSocket connection - should receive event:
# { type: 'status_changed', claim_id: '...', old_status: 'submitted', new_status: 'in_review', ... }
```

---

## 📊 Example JSON Responses

### Customer Claims List

```json
[
  {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "claim_number": "CLM-2026-000001",
    "status": "in_review",
    "claim_type": "auto_accident",
    "incident_datetime": "2026-02-03T10:30:00Z",
    "incident_description": "Vehicle collision on Highway 101",
    "location_address": "Highway 101, San Francisco, CA",
    "evidence_count": 3,
    "assigned_investigator": {
      "id": "456e4567-e89b-12d3-a456-426614174000",
      "investigator_id": "INV001",
      "full_name": "Sarah Johnson",
      "company_name": "Royal Sundaram",
      "rating": 4.8,
      "review_count": 52,
      "years_experience": 8,
      "availability_status": "available"
    },
    "ai_report": {
      "id": "789e4567-e89b-12d3-a456-426614174000",
      "status": "completed",
      "summary_text": "Low fraud risk detected",
      "risk_score": 0.15,
      "consistency_score": 0.92,
      "created_at": "2026-02-03T11:00:00Z"
    },
    "submitted_at": "2026-02-03T10:00:00Z",
    "in_review_at": "2026-02-03T10:30:00Z",
    "created_at": "2026-02-03T09:00:00Z",
    "updated_at": "2026-02-03T11:00:00Z"
  }
]
```

### Recommended Investigator

```json
{
  "id": "456e4567-e89b-12d3-a456-426614174000",
  "investigator_id": "INV001",
  "full_name": "Sarah Johnson",
  "company_name": "Royal Sundaram",
  "rating": 4.8,
  "review_count": 52,
  "years_experience": 8,
  "daily_capacity": 10,
  "availability_status": "available",
  "recommended_reason": "Opened your policy"
}
```

### WebSocket Status Change Event

```json
{
  "type": "status_changed",
  "claim_id": "123e4567-e89b-12d3-a456-426614174000",
  "old_status": "submitted",
  "new_status": "in_review",
  "reason": "Initial assessment complete",
  "updated_by": "Sarah Johnson",
  "timestamp": "2026-02-03T10:30:00Z"
}
```

### Company Investigators List

```json
[
  {
    "id": "456e4567-e89b-12d3-a456-426614174000",
    "investigator_id": "INV001",
    "full_name": "Sarah Johnson",
    "company_name": "Royal Sundaram",
    "rating": 4.8,
    "review_count": 52,
    "years_experience": 8,
    "daily_capacity": 10,
    "availability_status": "available"
  },
  {
    "id": "789e4567-e89b-12d3-a456-426614174000",
    "investigator_id": "INV002",
    "full_name": "Michael Chen",
    "company_name": "Royal Sundaram",
    "rating": 4.6,
    "review_count": 38,
    "years_experience": 6,
    "daily_capacity": 8,
    "availability_status": "available"
  }
]
```

---

## 🐛 Debugging

### Check Backend Logs for Errors

```bash
# In backend terminal, look for:
# 1. Import errors: "ModuleNotFoundError"
# 2. Schema errors: Check if timestamp fields exist
# 3. WebSocket errors: Check AsyncSessionLocal in websocket.py
```

### Verify Customer Can See Correct Investigators

Run this SQL query:

```sql
SELECT 
  p.policy_number,
  cu.full_name as customer_name,
  ic.name as insurance_company,
  COUNT(i.id) as available_investigators
FROM policies p
JOIN customers cu ON p.customer_id = cu.id
JOIN insurance_companies ic ON p.insurance_company_id = ic.id
LEFT JOIN investigators i ON i.company_name = ic.name
GROUP BY p.id, cu.id, ic.id;
```

### Test WebSocket Connection Manually

```javascript
// Open browser DevTools and run:
const ws = new WebSocket('ws://127.0.0.1:8000/ws/claims/YOUR_CLAIM_ID?user_id=YOUR_ID&user_type=customer');
ws.addEventListener('open', () => console.log('✓ Connected'));
ws.addEventListener('message', (e) => console.log('✓ Message:', e.data));
ws.addEventListener('error', (e) => console.error('✗ Error:', e));
ws.addEventListener('close', () => console.log('✗ Disconnected'));
```

---

## ⚠️ Common Issues & Fixes

### Issue: "No module named 'app.api.websocket'"

**Fix:** Restart backend server after creating websocket.py

### Issue: "Customer only sees mock claims, not DB claims"

**Fix:** Check:
1. `.env` file has correct `NEXT_PUBLIC_API_URL`
2. Components are using hooks (not hardcoded mock data)
3. Backend returns claims for customer_id

### Issue: WebSocket connects but doesn't receive updates

**Fix:**
1. Check `notify_claim_status_change()` is called in claim service
2. Verify claim_id format matches (string vs UUID)
3. Check browser DevTools Network tab for WebSocket frames
4. Fallback to polling works as alternative

### Issue: Investigator list shows everyone, not company-filtered

**Fix:**
1. Check `getCompanyInvestigators` is being called with correct companyId
2. Verify investigators in DB have matching `company_name`
3. Use SQL to check: `SELECT DISTINCT company_name FROM investigators`

---

## 📈 Performance Optimization

### Add Database Indexes (if not exists)

```sql
CREATE INDEX idx_claims_customer_id ON claims(customer_id);
CREATE INDEX idx_claims_investigator_id ON claims(assigned_investigator_id);
CREATE INDEX idx_claims_status ON claims(status);
CREATE INDEX idx_investigators_company ON investigators(company_name);
CREATE INDEX idx_evidence_claim_id ON evidence_files(claim_id);
CREATE INDEX idx_ai_report_claim_id ON ai_reports(claim_id);
```

### Enable Query Caching

Add to frontend (useClaims hook):

```typescript
const [cache, setCache] = useState<Map<string, Claim[]>>(new Map());

// Use cache if data is fresh (< 30 seconds)
```

### WebSocket Connection Pool

The manager in `websocket.py` automatically handles multiple connections per claim.

---

## ✅ Verification Checklist

- [ ] Backend routes created and tested with curl
- [ ] API client functions imported in components
- [ ] React hooks implemented in dashboard
- [ ] Mock data arrays removed from components
- [ ] WebSocket connection successful
- [ ] Status update triggers real-time event
- [ ] Customer only sees their own claims
- [ ] Investigator list filters by company
- [ ] Recommended investigator displays
- [ ] AI reports visible when available
- [ ] Evidence files show correctly
- [ ] Fallback to polling works if WebSocket fails
- [ ] Performance acceptable (< 2s load time)
- [ ] No console errors

---

## 📚 Additional Resources

- `VERIFICATION_QUERIES.sql` - SQL queries to test data consistency
- `API_DOCUMENTATION.md` - Full endpoint reference
- `DEPLOYMENT_GUIDE.md` - Production setup

---

## 🎯 Next Steps

1. **Test locally:** Run backend + frontend, verify data loads
2. **Monitor logs:** Check for errors during real-time updates
3. **Load testing:** Use tools like Artillery to test WebSocket scalability
4. **User testing:** Get feedback on UI/UX with real data
5. **Production:** Deploy with proper error handling and monitoring

