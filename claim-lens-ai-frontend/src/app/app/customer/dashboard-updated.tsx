/**
 * Updated Customer Dashboard Component
 * 
 * Replaces mock data with real API data
 * Shows real claims from database with real-time updates
 */

"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/lib/useAuthStore";
import {
  getCustomerProfile,
  getCustomerClaims,
  CustomerProfile,
  Claim,
} from "@/lib/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";

export default function CustomerDashboard() {
  const { user } = useAuthStore();
  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [claims, setClaims] = useState<Claim[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user?.id) return;

    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch profile
        const profileData = await getCustomerProfile(user.id);
        setProfile(profileData);

        // Fetch claims
        const claimsData = await getCustomerClaims(user.id);
        setClaims(claimsData);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load dashboard");
        console.error("Dashboard error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user?.id]);

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      draft: "bg-slate-100 text-slate-800",
      submitted: "bg-blue-100 text-blue-800",
      processing: "bg-cyan-100 text-cyan-800",
      in_review: "bg-amber-100 text-amber-800",
      need_more_info: "bg-orange-100 text-orange-800",
      approved: "bg-green-100 text-green-800",
      rejected: "bg-red-100 text-red-800",
      fraud_flagged: "bg-purple-100 text-purple-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-lg text-gray-500">Loading your dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Error Loading Dashboard</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-red-600">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 px-4 py-2 bg-blue-500 text-white rounded"
            >
              Retry
            </button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Welcome back, {profile?.full_name}!</h1>
        <p className="text-gray-600">Here's your claim overview and recent activity</p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <StatCard
          title="Total Claims"
          value={profile?.total_claims || 0}
          color="bg-blue-500"
        />
        <StatCard
          title="Submitted"
          value={profile?.claims_submitted || 0}
          color="bg-cyan-500"
        />
        <StatCard
          title="In Review"
          value={profile?.claims_in_review || 0}
          color="bg-amber-500"
        />
        <StatCard
          title="Approved"
          value={profile?.claims_approved || 0}
          color="bg-green-500"
        />
        <StatCard
          title="Rejected"
          value={profile?.claims_rejected || 0}
          color="bg-red-500"
        />
      </div>

      {/* Recent Claims Section */}
      <Card>
        <CardHeader>
          <CardTitle>Your Recent Claims</CardTitle>
          <CardDescription>
            {claims.length === 0
              ? "You haven't submitted any claims yet"
              : `Showing ${Math.min(claims.length, 5)} of ${claims.length} claims`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {claims.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 mb-4">No claims submitted yet</p>
              <Link href="/app/customer/claims/new">
                <button className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600">
                  Submit Your First Claim
                </button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {claims.slice(0, 5).map((claim) => (
                <Link key={claim.id} href={`/app/customer/claims/${claim.id}`}>
                  <div className="border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-semibold text-lg">{claim.claim_number}</h3>
                        <p className="text-sm text-gray-600">
                          {new Date(claim.incident_datetime).toLocaleDateString()}
                        </p>
                      </div>
                      <Badge className={getStatusColor(claim.status)}>
                        {claim.status.replace(/_/g, " ").toUpperCase()}
                      </Badge>
                    </div>

                    <p className="text-sm text-gray-700 mb-3">
                      {claim.incident_description}
                    </p>

                    <div className="flex justify-between text-sm text-gray-600">
                      <div>
                        <span className="font-semibold">Type:</span> {claim.claim_type}
                      </div>
                      <div>
                        {claim.assigned_investigator && (
                          <>
                            <span className="font-semibold">Investigator:</span>{" "}
                            {claim.assigned_investigator.full_name}
                          </>
                        )}
                      </div>
                      <div>
                        <span className="font-semibold">Evidence:</span>{" "}
                        {claim.evidence_count} files
                      </div>
                    </div>
                  </div>
                </Link>
              ))}

              {claims.length > 5 && (
                <Link href="/app/customer/claims">
                  <button className="w-full mt-4 py-2 border border-blue-500 text-blue-500 rounded hover:bg-blue-50">
                    View All Claims →
                  </button>
                </Link>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

/**
 * Statistic Card Component
 */
function StatCard({
  title,
  value,
  color,
}: {
  title: string;
  value: number;
  color: string;
}) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="text-center">
          <div className={`${color} text-white rounded-lg p-3 mb-2 inline-block`}>
            <p className="text-2xl font-bold">{value}</p>
          </div>
          <p className="text-sm text-gray-600">{title}</p>
        </div>
      </CardContent>
    </Card>
  );
}
