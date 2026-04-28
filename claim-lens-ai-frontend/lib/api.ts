/**
 * API Client Layer for ClaimLens Frontend
 * 
 * This module handles all backend API communication.
 * Replaces mock data with real API calls.
 */

import axios, { AxiosInstance } from "axios";

const rawApiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
const API_BASE_URL = `${rawApiUrl.replace(/\/+$/, '')}/api`;

// Create axios instance with default config
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * Extract customer ID from JWT token in localStorage
 */
function getCustomerIdFromToken(): string | null {
  try {
    const token = localStorage.getItem("access_token");
    if (!token) return null;
    
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    
    const payload = JSON.parse(atob(parts[1]));
    return payload.sub || null;
  } catch (error) {
    console.error("Error extracting customer ID from token:", error);
    return null;
  }
}

// Add token to requests if available
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ============================================================================
// CUSTOMER DASHBOARD ENDPOINTS
// ============================================================================

export interface Investigator {
  id: string;
  investigator_id: string;
  full_name: string;
  company_name: string;
  rating: number;
  review_count: number;
  years_experience: number;
  availability_status: string;
  recommended?: boolean;
}

export interface Evidence {
  id: string;
  file_name: string;
  evidence_type: string;
  uploaded_by: string;
  created_at: string;
}

export interface AIReport {
  id: string;
  status: string;
  summary_text?: string;
  risk_score?: number;
  consistency_score?: number;
  flags?: Record<string, any>;
  created_at: string;
}

export interface Claim {
  id: string;
  claim_number: string;
  status: string;
  claim_type: string;
  incident_datetime: string;
  incident_description: string;
  location_address?: string;
  location_lat?: number;
  location_lng?: number;
  evidence_count: number;
  evidence?: Evidence[];
  assigned_investigator?: Investigator;
  ai_report?: AIReport;
  submitted_at?: string;
  processing_started_at?: string;
  in_review_at?: string;
  decided_at?: string;
  decision_reason?: string;
  created_at: string;
  updated_at: string;
}

export interface CustomerProfile {
  customer_id: string;
  full_name: string;
  email: string;
  phone_number: string;
  address: string;
  date_of_birth: string;
  total_claims: number;
  claims_submitted: number;
  claims_approved: number;
  claims_rejected: number;
  claims_in_review: number;
  created_at: string;
}

/**
 * Get authenticated customer's profile
 */
export async function getCustomerProfile(): Promise<CustomerProfile> {
  try {
    // customer_id is extracted from JWT token on backend
    const response = await apiClient.get<CustomerProfile>("/customer/me");
    return response.data;
  } catch (error) {
    console.error("Error fetching customer profile:", error);
    throw error;
  }
}

/**
 * Get all claims for authenticated customer
 */
export async function getCustomerClaims(
  status?: string,
  limit = 20,
  offset = 0
): Promise<Claim[]> {
  try {
    const response = await apiClient.get<Claim[]>("/customer/claims", {
      params: {
        // customer_id is extracted from JWT token on backend
        status,
        limit,
        offset,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching customer claims:", error);
    throw error;
  }
}

/**
 * Get detailed view of a single claim
 */
export async function getCustomerClaimDetail(
  claimId: string
): Promise<Claim> {
  try {
    // customer_id is extracted from JWT token on backend
    const response = await apiClient.get<Claim>(`/customer/claims/${claimId}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching claim detail:", error);
    throw error;
  }
}

/**
 * Get investigator assigned to a claim
 */
export async function getClaimInvestigator(
  claimId: string
): Promise<Investigator> {
  try {
    // customer_id is extracted from JWT token on backend
    const response = await apiClient.get<Investigator>(
      `/customer/claims/${claimId}/investigator`
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching claim investigator:", error);
    throw error;
  }
}

export async function createClaim(
  payload: {
    policy_id: string
    claim_type: string
    incident_datetime: string
    incident_location_lat?: number
    incident_location_lng?: number
    incident_location_address?: string
    incident_location_method?: string
    incident_description: string
  }
): Promise<any> {
  try {
    const customerId = getCustomerIdFromToken();
    if (!customerId) {
      throw new Error("Customer ID not found in token");
    }
    
    // Create claim payload - exclude empty policy_id
    const claimData: any = {
      claim_type: payload.claim_type,
      incident_datetime: payload.incident_datetime,
      incident_location_lat: payload.incident_location_lat,
      incident_location_lng: payload.incident_location_lng,
      incident_location_address: payload.incident_location_address,
      incident_location_method: payload.incident_location_method,
      incident_description: payload.incident_description,
    };
    
    // Only include policy_id if it's not empty
    if (payload.policy_id && payload.policy_id.trim()) {
      claimData.policy_id = payload.policy_id;
    }
    
    const response = await apiClient.post<any>(`/claims?customer_id=${customerId}`, claimData);
    return response.data;
  } catch (error) {
    console.error("Error creating claim:", error);
    throw error;
  }
}

export async function submitClaim(claimId: string): Promise<any> {
  try {
    const response = await apiClient.post<any>(`/claims/${claimId}/submit`);
    return response.data;
  } catch (error) {
    console.error("Error submitting claim:", error);
    throw error;
  }
}

export async function assignInvestigator(
  claimId: string,
  investigatorId: string
): Promise<any> {
  try {
    const response = await apiClient.post<any>(`/claims/${claimId}/assign-investigator`, {
      investigator_id: investigatorId,
    });
    return response.data;
  } catch (error) {
    console.error("Error assigning investigator:", error);
    throw error;
  }
}

export async function getInvestigatorDashboard(
  investigatorId: string
): Promise<any> {
  try {
    const response = await apiClient.get<any>(`/investigator/dashboard/${investigatorId}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching investigator dashboard:", error);
    throw error;
  }
}


// ============================================================================
// INVESTIGATOR SELECTION ENDPOINTS
// ============================================================================

/**
 * Get investigators for a specific insurance company
 * Used when customer needs to select investigator during claim creation
 */
export async function getCompanyInvestigators(
  companyId: string,
  sort: "rating" | "experience" | "capacity" | "newest" = "rating",
  limit = 20,
  offset = 0
): Promise<Investigator[]> {
  try {
    const response = await apiClient.get<Investigator[]>(
      `/companies/${companyId}/investigators`,
      {
        params: { sort, limit, offset },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching company investigators:", error);
    throw error;
  }
}

/**
 * Get recommended investigator for a policy
 * Returns either the policy-opening investigator or top-rated for company
 */
export async function getRecommendedInvestigator(
  policyId: string
): Promise<any> {
  try {
    // customer_id is extracted from JWT token on backend
    const response = await apiClient.get<any>(
      `/policies/${policyId}/recommended-investigator`
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching recommended investigator:", error);
    throw error;
  }
}

/**
 * Get available investigators for a company (not at full capacity)
 */
export async function getAvailableInvestigators(
  companyName: string,
  limit = 50
): Promise<Investigator[]> {
  try {
    const response = await apiClient.get<Investigator[]>(
      "/investigators/available",
      {
        params: { company_name: companyName, limit },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching available investigators:", error);
    throw error;
  }
}

// ============================================================================
// INVESTIGATOR DASHBOARD ENDPOINTS
// ============================================================================

export interface InvestigatorProfile {
  id: string;
  investigator_id: string;
  full_name: string;
  email: string;
  phone_number: string;
  company_name: string;
  rating: number;
  review_count: number;
  years_experience: number;
  daily_capacity: number;
  availability_status: string;
  assigned_claims_count: number;
  pending_claims_count: number;
  created_at: string;
}

export interface ClaimAssignmentSummary {
  id: string;
  claim_number: string;
  customer_name: string;
  claim_type: string;
  status: string;
  incident_datetime: string;
  assigned_at?: string;
  created_at: string;
}

export interface InvestigatorAssignedClaims {
  investigator_id: string;
  total_assigned: number;
  pending: number;
  approved: number;
  rejected: number;
  claims: ClaimAssignmentSummary[];
}

/**
 * Get authenticated investigator's profile
 */
export async function getInvestigatorProfile(
  investigatorId: string
): Promise<InvestigatorProfile> {
  try {
    const response = await apiClient.get<InvestigatorProfile>("/investigator/me", {
      params: { investigator_id: investigatorId },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching investigator profile:", error);
    throw error;
  }
}

/**
 * Get all assigned claims for investigator
 */
export async function getInvestigatorAssignedClaims(
  investigatorId: string,
  status?: string,
  limit = 50,
  offset = 0
): Promise<InvestigatorAssignedClaims> {
  try {
    const response = await apiClient.get<InvestigatorAssignedClaims>(
      "/investigator/claims/assigned",
      {
        params: {
          investigator_id: investigatorId,
          status,
          limit,
          offset,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching assigned claims:", error);
    throw error;
  }
}

/**
 * Get claim detail for investigator
 */
export async function getInvestigatorClaimDetail(
  investigatorId: string,
  claimId: string
): Promise<any> {
  try {
    const response = await apiClient.get<any>(
      `/investigator/claims/${claimId}`,
      {
        params: { investigator_id: investigatorId },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching investigator claim detail:", error);
    throw error;
  }
}

// ============================================================================
// WEBSOCKET REAL-TIME UPDATES
// ============================================================================

export type ClaimEventType =
  | "status_changed"
  | "investigator_assigned"
  | "ai_report_updated"
  | "evidence_added"
  | "action_added"
  | "claim_created"
  | "fraud_flagged"
  | "initial_state";

export interface ClaimEvent {
  type: ClaimEventType;
  claim_id: string;
  timestamp: string;
  [key: string]: any;
}

/**
 * Connect to WebSocket for real-time claim updates
 * 
 * Usage:
 * const ws = connectToClaimUpdates(claimId, userId, 'customer', (event) => {
 *   console.log('Claim updated:', event);
 * });
 * 
 * Later: ws.close();
 */
export function connectToClaimUpdates(
  claimId: string,
  userId: string,
  userType: "customer" | "investigator",
  onMessage: (event: ClaimEvent) => void,
  onError?: (error: Event) => void,
  onClose?: (event: CloseEvent) => void
): WebSocket {
  const wsProtocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  const wsUrl = `${wsProtocol}//${window.location.host}/ws/claims/${claimId}?user_id=${userId}&user_type=${userType}`;

  const ws = new WebSocket(wsUrl);

  ws.onopen = () => {
    console.log(`WebSocket connected to claim ${claimId}`);
  };

  ws.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      onMessage(data);
    } catch (error) {
      console.error("Error parsing WebSocket message:", error);
    }
  };

  ws.onerror = (error) => {
    console.error("WebSocket error:", error);
    if (onError) onError(error);
  };

  ws.onclose = (event) => {
    console.log(`WebSocket closed for claim ${claimId}`);
    if (onClose) onClose(event);
  };

  return ws;
}

/**
 * Fallback: Poll claim status if WebSocket not available
 * Polls every 5 seconds
 */
export function pollClaimStatus(
  claimId: string,
  onUpdate: (claim: Claim) => void,
  interval = 5000
): NodeJS.Timeout {
  const pollTimer = setInterval(async () => {
    try {
      const claim = await getCustomerClaimDetail(claimId);
      onUpdate(claim);
    } catch (error) {
      console.error("Error polling claim status:", error);
    }
  }, interval);

  return pollTimer;
}

export default apiClient;
