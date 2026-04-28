/**
 * Real-time React Hooks for ClaimLens
 * 
 * Hooks for WebSocket connection, real-time updates, and polling fallback
 */

import { useEffect, useState, useCallback, useRef } from "react";
import {
  connectToClaimUpdates,
  pollClaimStatus,
  getCustomerClaimDetail,
  getInvestigatorClaimDetail,
  Claim,
  ClaimEvent,
} from "@/lib/api";

/**
 * Hook: useClaimRealtime
 * 
 * Connects to WebSocket for real-time claim updates
 * Falls back to polling if WebSocket fails
 * 
 * Usage:
 * const { claim, isLoading, error, event } = useClaimRealtime(claimId, userId, 'customer');
 */
export function useClaimRealtime(
  claimId: string,
  userId: string,
  userType: "customer" | "investigator",
  initialClaim?: Claim
) {
  const [claim, setClaim] = useState<Claim | null>(initialClaim || null);
  const [isLoading, setIsLoading] = useState(!initialClaim);
  const [error, setError] = useState<string | null>(null);
  const [event, setEvent] = useState<ClaimEvent | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  const wsRef = useRef<WebSocket | null>(null);
  const pollTimerRef = useRef<NodeJS.Timeout | null>(null);

  const handleMessage = useCallback(
    (wsEvent: ClaimEvent) => {
      setEvent(wsEvent);

      // Update claim based on event type
      if (wsEvent.type === "status_changed") {
        setClaim((prev) =>
          prev
            ? {
                ...prev,
                status: wsEvent.new_status,
                decision_reason: wsEvent.reason,
                decided_at: wsEvent.timestamp,
              }
            : null
        );
      } else if (wsEvent.type === "investigator_assigned") {
        setClaim((prev) =>
          prev
            ? {
                ...prev,
                assigned_investigator: {
                  id: wsEvent.investigator_id,
                  full_name: wsEvent.investigator_name,
                  company_name: wsEvent.company_name,
                  investigator_id: wsEvent.investigator_id,
                  rating: 0,
                  review_count: 0,
                  years_experience: 0,
                  availability_status: "available",
                },
              }
            : null
        );
      } else if (wsEvent.type === "ai_report_updated") {
        setClaim((prev) =>
          prev
            ? {
                ...prev,
                ai_report: {
                  id: wsEvent.report_id || "",
                  status: "completed",
                  summary_text: wsEvent.summary,
                  risk_score: wsEvent.risk_score,
                  consistency_score: wsEvent.consistency_score,
                  created_at: wsEvent.timestamp,
                },
              }
            : null
        );
      } else if (wsEvent.type === "evidence_added") {
        setClaim((prev) =>
          prev
            ? {
                ...prev,
                evidence_count: (prev.evidence_count || 0) + 1,
              }
            : null
        );
      }
    },
    []
  );

  const startPolling = useCallback(() => {
    console.log("Starting claim status polling...");
    if (userType === "customer") {
      pollTimerRef.current = pollClaimStatus(
        userId,
        claimId,
        (updatedClaim) => {
          setClaim(updatedClaim);
        },
        5000
      );
    }
  }, [claimId, userId, userType]);

  useEffect(() => {
    let mounted = true;

    const connectWebSocket = async () => {
      try {
        setIsLoading(true);

        // Try WebSocket first
        wsRef.current = connectToClaimUpdates(
          claimId,
          userId,
          userType,
          (wsEvent) => {
            if (mounted) {
              handleMessage(wsEvent);
            }
          },
          (wsError) => {
            console.log("WebSocket failed, falling back to polling");
            // Fall back to polling on error
            startPolling();
          },
          () => {
            if (mounted) {
              setIsConnected(false);
            }
          }
        );

        // Set connected after successful connection
        wsRef.current.onopen = () => {
          if (mounted) {
            setIsConnected(true);
            setIsLoading(false);
          }
        };
      } catch (err) {
        console.error("Error connecting to WebSocket:", err);
        // Fall back to polling
        if (mounted) {
          setIsLoading(false);
          startPolling();
        }
      }
    };

    connectWebSocket();

    return () => {
      mounted = false;
      if (wsRef.current) {
        wsRef.current.close();
      }
      if (pollTimerRef.current) {
        clearInterval(pollTimerRef.current);
      }
    };
  }, [claimId, userId, userType, handleMessage, startPolling]);

  return {
    claim,
    isLoading,
    error,
    event,
    isConnected,
  };
}

/**
 * Hook: useClaimPolling
 * 
 * Simple polling hook without WebSocket
 * Useful for fallback or simple cases
 */
export function useClaimPolling(
  customerId: string,
  claimId: string,
  interval = 5000,
  userType: "customer" | "investigator" = "customer"
) {
  const [claim, setClaim] = useState<Claim | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    let pollTimer: NodeJS.Timeout;

    const poll = async () => {
      try {
        const fetchFn =
          userType === "customer"
            ? () => getCustomerClaimDetail(customerId, claimId)
            : () => getInvestigatorClaimDetail(customerId, claimId);

        const data = await fetchFn();
        if (mounted) {
          setClaim(data);
          setError(null);
          setIsLoading(false);
        }
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err.message : "Error fetching claim");
        }
      }
    };

    // Initial fetch
    poll();

    // Set up polling
    pollTimer = setInterval(poll, interval);

    return () => {
      mounted = false;
      clearInterval(pollTimer);
    };
  }, [customerId, claimId, interval, userType]);

  return { claim, isLoading, error };
}

/**
 * Hook: useCustomerClaims
 * 
 * Fetch all customer claims with optional filtering
 */
export function useCustomerClaims(
  customerId: string | null,
  status?: string
) {
  const [claims, setClaims] = useState<Claim[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!customerId) {
      setIsLoading(false);
      return;
    }

    let mounted = true;

    const fetchClaims = async () => {
      try {
        const { getCustomerClaims } = await import("@/lib/api");
        const data = await getCustomerClaims(customerId, status);
        if (mounted) {
          setClaims(data);
          setError(null);
        }
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err.message : "Error fetching claims");
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    fetchClaims();

    return () => {
      mounted = false;
    };
  }, [customerId, status]);

  return { claims, isLoading, error };
}

/**
 * Hook: useInvestigatorClaims
 * 
 * Fetch investigator's assigned claims
 */
export function useInvestigatorClaims(
  investigatorId: string | null,
  status?: string
) {
  const [claims, setClaims] = useState<any[]>([]);
  const [stats, setStats] = useState({
    total_assigned: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!investigatorId) {
      setIsLoading(false);
      return;
    }

    let mounted = true;

    const fetchClaims = async () => {
      try {
        const { getInvestigatorAssignedClaims } = await import("@/lib/api");
        const data = await getInvestigatorAssignedClaims(
          investigatorId,
          status
        );
        if (mounted) {
          setClaims(data.claims);
          setStats({
            total_assigned: data.total_assigned,
            pending: data.pending,
            approved: data.approved,
            rejected: data.rejected,
          });
          setError(null);
        }
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err.message : "Error fetching claims");
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    fetchClaims();

    return () => {
      mounted = false;
    };
  }, [investigatorId, status]);

  return { claims, stats, isLoading, error };
}

/**
 * Hook: useCompanyInvestigators
 * 
 * Fetch investigators for a company
 */
export function useCompanyInvestigators(
  companyId: string | null,
  sort: "rating" | "experience" | "capacity" | "newest" = "rating"
) {
  const [investigators, setInvestigators] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!companyId) {
      setIsLoading(false);
      return;
    }

    let mounted = true;

    const fetchInvestigators = async () => {
      try {
        const { getCompanyInvestigators } = await import("@/lib/api");
        const data = await getCompanyInvestigators(companyId, sort);
        if (mounted) {
          setInvestigators(data);
          setError(null);
        }
      } catch (err) {
        if (mounted) {
          setError(
            err instanceof Error ? err.message : "Error fetching investigators"
          );
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    fetchInvestigators();

    return () => {
      mounted = false;
    };
  }, [companyId, sort]);

  return { investigators, isLoading, error };
}
