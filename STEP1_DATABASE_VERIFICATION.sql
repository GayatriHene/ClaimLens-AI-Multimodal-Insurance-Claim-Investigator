-- ============================================================================
-- STEP 1: DATABASE VERIFICATION QUERIES
-- ============================================================================
-- Run these queries in psql to verify your database contains real data
-- and relationships are correct.
-- ============================================================================

-- Check PostgreSQL version
SELECT version();

-- ============================================================================
-- 1. LIST ALL CUSTOMERS
-- ============================================================================
-- This verifies customers exist in the database
SELECT 
  id,
  full_name,
  email,
  phone_number,
  address,
  created_at
FROM customer
ORDER BY created_at DESC
LIMIT 10;

-- Count total customers
SELECT COUNT(*) as total_customers FROM customer;

-- ============================================================================
-- 2. LIST ALL CLAIMS
-- ============================================================================
-- This verifies claims exist in the database
SELECT 
  id,
  claim_number,
  customer_id,
  status,
  claim_type,
  incident_description,
  created_at,
  updated_at
FROM claim
ORDER BY created_at DESC
LIMIT 20;

-- Count total claims
SELECT COUNT(*) as total_claims FROM claim;

-- ============================================================================
-- 3. CLAIMS FOR SPECIFIC CUSTOMER
-- ============================================================================
-- Replace 'YOUR_CUSTOMER_ID_HERE' with an actual customer UUID from query #1
-- This verifies claims are linked to customers correctly

-- First, let's find a customer with claims:
WITH customer_with_claims AS (
  SELECT 
    customer_id,
    COUNT(*) as claim_count
  FROM claim
  GROUP BY customer_id
  HAVING COUNT(*) > 0
  ORDER BY COUNT(*) DESC
  LIMIT 1
)
SELECT 
  c.id as customer_id,
  c.full_name,
  c.email,
  cl.id as claim_id,
  cl.claim_number,
  cl.status,
  cl.claim_type,
  cl.created_at
FROM customer c
JOIN claim cl ON c.id = cl.customer_id
WHERE c.id = (SELECT customer_id FROM customer_with_claims)
ORDER BY cl.created_at DESC;

-- ============================================================================
-- 4. VERIFY CUSTOMER_ID MATCHES IN CLAIMS
-- ============================================================================
-- This checks if claim.customer_id matches logged-in customer_id
-- Replace 'YOUR_CUSTOMER_ID_HERE' with actual customer UUID

-- Example: Get all claims for first customer with claims
WITH customer_claims AS (
  SELECT DISTINCT customer_id 
  FROM claim 
  WHERE customer_id IS NOT NULL 
  LIMIT 1
)
SELECT 
  c.id,
  c.full_name,
  c.email,
  COUNT(cl.id) as claim_count,
  STRING_AGG(DISTINCT cl.claim_number, ', ') as claim_numbers
FROM customer c
JOIN claim cl ON c.id = cl.customer_id
WHERE c.id = (SELECT customer_id FROM customer_claims)
GROUP BY c.id, c.full_name, c.email;

-- ============================================================================
-- 5. VERIFY POLICY_ID AND INSURANCE_COMPANY_ID LINKAGE
-- ============================================================================
-- This checks if claims are properly linked to policies and insurance companies

SELECT 
  c.id as claim_id,
  c.claim_number,
  c.status,
  p.id as policy_id,
  p.policy_number,
  ic.id as company_id,
  ic.company_name,
  p.coverage_type
FROM claim c
LEFT JOIN policy p ON c.policy_id = p.id
LEFT JOIN insurance_company ic ON p.insurance_company_id = ic.id
ORDER BY c.created_at DESC
LIMIT 20;

-- Check for orphaned claims (claims without policies)
SELECT 
  COUNT(*) as claims_without_policy
FROM claim
WHERE policy_id IS NULL;

-- Check for orphaned policies (policies without insurance company)
SELECT 
  COUNT(*) as policies_without_company
FROM policy
WHERE insurance_company_id IS NULL;

-- ============================================================================
-- 6. VERIFY CLAIM STATUS DISTRIBUTION
-- ============================================================================
-- This shows the breakdown of claims by status
SELECT 
  status,
  COUNT(*) as count
FROM claim
GROUP BY status
ORDER BY count DESC;

-- ============================================================================
-- 7. CHECK FOR DATA CONSISTENCY ISSUES
-- ============================================================================
-- Find claims with missing required fields
SELECT 
  id,
  claim_number,
  customer_id,
  status,
  CASE 
    WHEN customer_id IS NULL THEN 'Missing customer_id'
    WHEN claim_number IS NULL THEN 'Missing claim_number'
    WHEN status IS NULL THEN 'Missing status'
    WHEN incident_description IS NULL THEN 'Missing incident_description'
    ELSE 'OK'
  END as data_quality
FROM claim
WHERE customer_id IS NULL 
   OR claim_number IS NULL 
   OR status IS NULL 
   OR incident_description IS NULL;

-- ============================================================================
-- 8. SAMPLE DETAILED CLAIM VIEW
-- ============================================================================
-- This shows a complete view of a claim with all related data
-- Replace the LIMIT with WHERE clause if you want specific claim

SELECT 
  c.id as claim_id,
  c.claim_number,
  c.customer_id,
  cust.full_name as customer_name,
  cust.email as customer_email,
  c.status,
  c.claim_type,
  c.incident_datetime,
  c.incident_description,
  p.policy_number,
  ic.company_name,
  c.location_address,
  c.location_lat,
  c.location_lng,
  c.created_at,
  c.updated_at
FROM claim c
JOIN customer cust ON c.customer_id = cust.id
LEFT JOIN policy p ON c.policy_id = p.id
LEFT JOIN insurance_company ic ON p.insurance_company_id = ic.id
ORDER BY c.created_at DESC
LIMIT 5;

-- ============================================================================
-- 9. CHECK EVIDENCE FILES LINKED TO CLAIMS
-- ============================================================================
-- This verifies evidence files are properly associated with claims

SELECT 
  c.claim_number,
  COUNT(e.id) as evidence_count,
  STRING_AGG(DISTINCT e.file_name, ', ') as file_names,
  STRING_AGG(DISTINCT e.evidence_type, ', ') as evidence_types
FROM claim c
LEFT JOIN evidence_file e ON c.id = e.claim_id
GROUP BY c.id, c.claim_number
ORDER BY evidence_count DESC;

-- ============================================================================
-- 10. CHECK INVESTIGATOR ASSIGNMENTS
-- ============================================================================
-- This verifies investigators are assigned to claims

SELECT 
  c.claim_number,
  c.status,
  inv.full_name as investigator_name,
  inv.company_name as investigator_company,
  c.assigned_investigator_id
FROM claim c
LEFT JOIN investigator inv ON c.assigned_investigator_id = inv.id
ORDER BY c.created_at DESC
LIMIT 20;

-- ============================================================================
-- SUMMARY QUERY - Run this to get an overview
-- ============================================================================
SELECT 
  (SELECT COUNT(*) FROM customer) as total_customers,
  (SELECT COUNT(*) FROM claim) as total_claims,
  (SELECT COUNT(*) FROM policy) as total_policies,
  (SELECT COUNT(*) FROM insurance_company) as total_companies,
  (SELECT COUNT(*) FROM investigator) as total_investigators,
  (SELECT COUNT(DISTINCT customer_id) FROM claim) as customers_with_claims;
