-- ============================================================================
-- ClaimLens AI - Database Verification & Testing Queries
-- ============================================================================
-- 
-- Use these queries to verify data consistency and test the backend
-- These queries are compatible with PostgreSQL and SQLite
--

-- ============================================================================
-- 1. VERIFY CUSTOMER DATA
-- ============================================================================

-- Check if customers exist
SELECT id, full_name, email, phone_number, created_at
FROM customers
LIMIT 5;

-- Count customers by status
SELECT 
  is_active,
  COUNT(*) as count
FROM customers
GROUP BY is_active;

-- ============================================================================
-- 2. VERIFY CLAIMS DATA
-- ============================================================================

-- Check claims exist for each customer
SELECT 
  c.customer_id,
  cu.full_name as customer_name,
  COUNT(c.id) as total_claims,
  COUNT(CASE WHEN c.status = 'submitted' THEN 1 END) as submitted,
  COUNT(CASE WHEN c.status = 'in_review' THEN 1 END) as in_review,
  COUNT(CASE WHEN c.status = 'approved' THEN 1 END) as approved,
  COUNT(CASE WHEN c.status = 'rejected' THEN 1 END) as rejected
FROM claims c
JOIN customers cu ON c.customer_id = cu.id
GROUP BY c.customer_id, cu.full_name;

-- Get all claims with full details
SELECT 
  c.id,
  c.claim_number,
  c.status,
  c.claim_type,
  cu.full_name as customer_name,
  cu.email as customer_email,
  i.full_name as investigator_name,
  ic.name as company_name,
  c.created_at,
  c.updated_at
FROM claims c
JOIN customers cu ON c.customer_id = cu.id
LEFT JOIN investigators i ON c.assigned_investigator_id = i.id
LEFT JOIN insurance_companies ic ON c.assigned_investigator_id IS NOT NULL;

-- Check claims without assigned investigator
SELECT 
  claim_number,
  status,
  created_at
FROM claims
WHERE assigned_investigator_id IS NULL
LIMIT 10;

-- ============================================================================
-- 3. VERIFY INVESTIGATOR DATA
-- ============================================================================

-- List all investigators with company
SELECT 
  id,
  investigator_id,
  full_name,
  company_name,
  rating,
  review_count,
  availability_status,
  created_at
FROM investigators
ORDER BY rating DESC;

-- Count investigators per company
SELECT 
  company_name,
  COUNT(*) as count,
  AVG(rating) as avg_rating,
  COUNT(CASE WHEN availability_status = 'available' THEN 1 END) as available
FROM investigators
GROUP BY company_name;

-- Get top-rated investigators per company
SELECT 
  company_name,
  full_name,
  rating,
  years_experience
FROM (
  SELECT 
    company_name,
    full_name,
    rating,
    years_experience,
    ROW_NUMBER() OVER (PARTITION BY company_name ORDER BY rating DESC) as rn
  FROM investigators
) ranked
WHERE rn <= 3;

-- ============================================================================
-- 4. VERIFY INSURANCE COMPANY DATA
-- ============================================================================

-- List all insurance companies
SELECT 
  id,
  name,
  created_at
FROM insurance_companies;

-- Check which companies have investigators
SELECT DISTINCT
  ic.name,
  COUNT(i.id) as investigator_count
FROM insurance_companies ic
LEFT JOIN investigators i ON i.company_name = ic.name
GROUP BY ic.name;

-- ============================================================================
-- 5. VERIFY POLICY DATA
-- ============================================================================

-- Get policies with their customers and companies
SELECT 
  p.id,
  p.policy_number,
  cu.full_name as customer_name,
  ic.name as insurance_company,
  p.coverage_type,
  p.start_date,
  p.end_date
FROM policies p
JOIN customers cu ON p.customer_id = cu.id
JOIN insurance_companies ic ON p.insurance_company_id = ic.id;

-- Get recommended investigators for each policy
SELECT 
  p.policy_number,
  cu.full_name as customer_name,
  ic.name as company_name,
  CASE 
    WHEN p.created_by_investigator_id IS NOT NULL 
    THEN (SELECT full_name FROM investigators WHERE id = p.created_by_investigator_id)
    ELSE (SELECT full_name FROM investigators WHERE company_name = ic.name ORDER BY rating DESC LIMIT 1)
  END as recommended_investigator
FROM policies p
JOIN customers cu ON p.customer_id = cu.id
JOIN insurance_companies ic ON p.insurance_company_id = ic.id;

-- ============================================================================
-- 6. VERIFY EVIDENCE FILES
-- ============================================================================

-- Count evidence per claim
SELECT 
  c.claim_number,
  COUNT(e.id) as evidence_count
FROM claims c
LEFT JOIN evidence_files e ON c.id = e.claim_id
GROUP BY c.id, c.claim_number
ORDER BY evidence_count DESC;

-- Get evidence files with storage info
SELECT 
  e.id,
  e.file_name,
  e.evidence_type,
  c.claim_number,
  e.storage_provider,
  e.file_size_bytes,
  e.created_at
FROM evidence_files e
JOIN claims c ON e.claim_id = c.id
ORDER BY e.created_at DESC
LIMIT 20;

-- ============================================================================
-- 7. VERIFY AI REPORTS
-- ============================================================================

-- Check AI reports generated
SELECT 
  ar.id,
  c.claim_number,
  ar.status,
  ar.risk_score,
  ar.consistency_score,
  ar.created_at
FROM ai_reports ar
JOIN claims c ON ar.claim_id = c.id;

-- Claims without AI reports
SELECT 
  claim_number,
  status,
  created_at
FROM claims
WHERE id NOT IN (SELECT claim_id FROM ai_reports)
LIMIT 10;

-- ============================================================================
-- 8. VERIFY CLAIM ASSIGNMENTS
-- ============================================================================

-- Get all claim assignments
SELECT 
  ca.id,
  c.claim_number,
  i.full_name as investigator_name,
  ca.is_active,
  ca.assigned_at,
  ca.unassigned_at
FROM claim_assignments ca
JOIN claims c ON ca.claim_id = c.id
JOIN investigators i ON ca.investigator_id = i.id
ORDER BY ca.assigned_at DESC;

-- Current active assignments
SELECT 
  c.claim_number,
  i.full_name as investigator_name,
  ca.assigned_at,
  COUNT(DISTINCT e.id) as evidence_count
FROM claim_assignments ca
JOIN claims c ON ca.claim_id = c.id
JOIN investigators i ON ca.investigator_id = i.id
LEFT JOIN evidence_files e ON c.id = e.claim_id
WHERE ca.is_active = true
GROUP BY c.id, ca.id, i.id;

-- ============================================================================
-- 9. VERIFY INVESTIGATOR ACTIONS
-- ============================================================================

-- Get recent investigator actions
SELECT 
  ia.id,
  c.claim_number,
  i.full_name as investigator_name,
  ia.action_type,
  ia.action_reason,
  ia.created_at
FROM investigator_actions ia
JOIN claims c ON ia.claim_id = c.id
JOIN investigators i ON ia.investigator_id = i.id
ORDER BY ia.created_at DESC
LIMIT 20;

-- ============================================================================
-- 10. DATA CONSISTENCY CHECKS
-- ============================================================================

-- Check for orphaned claims (customer deleted but claim exists)
SELECT 
  c.id,
  c.claim_number
FROM claims c
LEFT JOIN customers cu ON c.customer_id = cu.id
WHERE cu.id IS NULL;

-- Check for claims with investigator not in company
SELECT 
  c.claim_number,
  i.full_name as investigator_name,
  i.company_name as investigator_company,
  p.insurance_company_id as policy_company_id
FROM claims c
JOIN investigators i ON c.assigned_investigator_id = i.id
JOIN policies p ON c.policy_id = p.id
WHERE i.company_name != (SELECT name FROM insurance_companies WHERE id = p.insurance_company_id);

-- Check for duplicate claim numbers
SELECT 
  claim_number,
  COUNT(*) as count
FROM claims
GROUP BY claim_number
HAVING COUNT(*) > 1;

-- ============================================================================
-- 11. TEST DATA INSERTION (for development)
-- ============================================================================

-- Insert test customer (if table is empty)
-- INSERT INTO customers (id, full_name, email, phone_number, date_of_birth, address, is_active, created_at, updated_at)
-- VALUES (
--   'f47ac10b-58cc-4372-a567-0e02b2c3d479',
--   'John Doe',
--   'john.doe@example.com',
--   '+1-555-0100',
--   '1990-01-15',
--   '123 Main St, New York, NY 10001',
--   true,
--   CURRENT_TIMESTAMP,
--   CURRENT_TIMESTAMP
-- );

-- Insert test claim
-- INSERT INTO claims (id, claim_number, customer_id, policy_id, assigned_investigator_id, status, claim_type, incident_datetime, incident_description, location_address, is_active, created_at, updated_at)
-- VALUES (
--   'f47ac10b-58cc-4372-a567-0e02b2c3d480',
--   'CLM-2026-000001',
--   'f47ac10b-58cc-4372-a567-0e02b2c3d479',
--   'policy-id-here',
--   'investigator-id-here',
--   'submitted',
--   'auto_accident',
--   CURRENT_TIMESTAMP,
--   'Vehicle collision on Highway 101',
--   'Highway 101, San Francisco, CA',
--   true,
--   CURRENT_TIMESTAMP,
--   CURRENT_TIMESTAMP
-- );

-- ============================================================================
-- 12. PERFORMANCE QUERIES
-- ============================================================================

-- Slow claims (not updated recently)
SELECT 
  claim_number,
  status,
  updated_at,
  CURRENT_TIMESTAMP - updated_at as age
FROM claims
ORDER BY updated_at ASC
LIMIT 10;

-- Investigator workload
SELECT 
  i.full_name,
  i.daily_capacity,
  COUNT(c.id) as assigned_claims,
  COUNT(CASE WHEN c.status IN ('submitted', 'processing', 'in_review') THEN 1 END) as active_claims
FROM investigators i
LEFT JOIN claims c ON i.id = c.assigned_investigator_id AND c.is_active = true
GROUP BY i.id
ORDER BY assigned_claims DESC;

-- ============================================================================
-- Query Tips:
-- 
-- 1. For SQLite, some functions might need adjustments:
--    - Replace CURRENT_TIMESTAMP with datetime('now')
--    - ROW_NUMBER() might not be available (use LIMIT instead)
-- 
-- 2. To test real-time updates, insert a claim and then update status:
--    UPDATE claims SET status = 'in_review' WHERE claim_number = 'CLM-2026-000001';
--
-- 3. Monitor WebSocket connections with these queries:
--    - Check claim status updates: SELECT * FROM claims ORDER BY updated_at DESC LIMIT 1;
--    - Verify investigator assignments updated customer's view
--
-- 4. Performance: Add indexes on frequently queried columns:
--    CREATE INDEX idx_claims_customer_id ON claims(customer_id);
--    CREATE INDEX idx_claims_status ON claims(status);
--    CREATE INDEX idx_investigator_company ON investigators(company_name);
--
