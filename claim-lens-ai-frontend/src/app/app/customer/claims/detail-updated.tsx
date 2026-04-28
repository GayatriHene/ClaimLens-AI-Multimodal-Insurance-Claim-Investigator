/**
 * Updated Claim Detail Component with Real-Time Updates
 * 
 * Shows live claim status, investigator info, evidence, and AI report
 * Connects to WebSocket for instant updates
 */

"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useAuthStore } from "@/lib/useAuthStore";
import { useClaimRealtime } from "@/hooks/useClaimRealtime";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function ClaimDetailPage() {
  const params = useParams();
  const claimId = params?.id as string;
  const { user } = useAuthStore();

  const { claim, isLoading, error, event, isConnected } = useClaimRealtime(
    claimId,
    user?.id || "",
    "customer"
  );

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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-lg text-gray-500">Loading claim details...</p>
      </div>
    );
  }

  if (error || !claim) {
    return (
      <Alert variant="destructive">
        <AlertDescription>
          {error || "Failed to load claim details"}
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold">{claim.claim_number}</h1>
            <p className="text-gray-600">
              Submitted {new Date(claim.created_at).toLocaleDateString()}
            </p>
          </div>
          <div className="text-right">
            <Badge className={getStatusColor(claim.status)}>
              {claim.status.replace(/_/g, " ").toUpperCase()}
            </Badge>
            {isConnected && (
              <p className="text-xs text-green-600 mt-2">● Live Updates</p>
            )}
          </div>
        </div>
      </div>

      {/* Recent Event Alert */}
      {event && (
        <Alert>
          <AlertDescription>
            <strong>Update:</strong> {getEventDescription(event)}
          </AlertDescription>
        </Alert>
      )}

      {/* Claim Details */}
      <Card>
        <CardHeader>
          <CardTitle>Claim Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Claim Type</p>
              <p className="font-semibold">{claim.claim_type}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Incident Date</p>
              <p className="font-semibold">
                {new Date(claim.incident_datetime).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div>
            <p className="text-sm text-gray-600">Description</p>
            <p className="font-semibold">{claim.incident_description}</p>
          </div>

          {claim.location_address && (
            <div>
              <p className="text-sm text-gray-600">Location</p>
              <p className="font-semibold">{claim.location_address}</p>
            </div>
          )}

          {claim.decision_reason && (
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Decision Reason</p>
              <p className="font-semibold text-blue-900">{claim.decision_reason}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Assigned Investigator */}
      {claim.assigned_investigator && (
        <Card>
          <CardHeader>
            <CardTitle>Assigned Investigator</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Name</p>
                <p className="font-semibold">{claim.assigned_investigator.full_name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Company</p>
                <p className="font-semibold">{claim.assigned_investigator.company_name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Rating</p>
                <p className="font-semibold">
                  ⭐ {claim.assigned_investigator.rating.toFixed(1)} (
                  {claim.assigned_investigator.review_count} reviews)
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Experience</p>
                <p className="font-semibold">
                  {claim.assigned_investigator.years_experience} years
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Evidence Files */}
      <Card>
        <CardHeader>
          <CardTitle>Evidence Files</CardTitle>
          <CardDescription>
            {claim.evidence_count} files uploaded
          </CardDescription>
        </CardHeader>
        <CardContent>
          {claim.evidence && claim.evidence.length > 0 ? (
            <div className="space-y-2">
              {claim.evidence.map((file) => (
                <div key={file.id} className="border rounded p-3 flex justify-between items-center">
                  <div>
                    <p className="font-semibold">{file.file_name}</p>
                    <p className="text-sm text-gray-600">
                      {file.evidence_type} · Uploaded by {file.uploaded_by}
                    </p>
                  </div>
                  <p className="text-xs text-gray-500">
                    {new Date(file.created_at).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No evidence files uploaded yet</p>
          )}
        </CardContent>
      </Card>

      {/* AI Report */}
      {claim.ai_report && (
        <Card>
          <CardHeader>
            <CardTitle>AI Analysis Report</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Risk Score</p>
                <p className="font-semibold text-lg">
                  {claim.ai_report.risk_score?.toFixed(2) || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Consistency Score</p>
                <p className="font-semibold text-lg">
                  {claim.ai_report.consistency_score?.toFixed(2) || "N/A"}
                </p>
              </div>
            </div>

            {claim.ai_report.summary_text && (
              <div>
                <p className="text-sm text-gray-600">Summary</p>
                <p className="font-semibold">{claim.ai_report.summary_text}</p>
              </div>
            )}

            {claim.ai_report.flags && Object.keys(claim.ai_report.flags).length > 0 && (
              <div className="bg-red-50 p-4 rounded-lg">
                <p className="text-sm font-semibold text-red-900 mb-2">Flags Detected:</p>
                <ul className="list-disc list-inside text-sm text-red-800">
                  {Object.entries(claim.ai_report.flags).map(([key, value]) => (
                    <li key={key}>
                      {key}: {String(value)}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Timeline */}
      <Card>
        <CardHeader>
          <CardTitle>Timeline</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <TimelineItem
              label="Submitted"
              date={claim.submitted_at}
            />
            <TimelineItem
              label="Processing Started"
              date={claim.processing_started_at}
            />
            <TimelineItem
              label="In Review"
              date={claim.in_review_at}
            />
            <TimelineItem
              label="Decided"
              date={claim.decided_at}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

/**
 * Timeline Item Component
 */
function TimelineItem({ label, date }: { label: string; date?: string }) {
  return (
    <div className="flex gap-4">
      <div className="flex flex-col items-center">
        <div className={`w-3 h-3 rounded-full ${date ? "bg-green-500" : "bg-gray-300"}`} />
      </div>
      <div className="py-1">
        <p className="text-sm font-semibold">{label}</p>
        {date ? (
          <p className="text-xs text-gray-600">
            {new Date(date).toLocaleString()}
          </p>
        ) : (
          <p className="text-xs text-gray-400">Pending...</p>
        )}
      </div>
    </div>
  );
}

/**
 * Get human-readable event description
 */
function getEventDescription(event: any): string {
  switch (event.type) {
    case "status_changed":
      return `Status changed to ${event.new_status.replace(/_/g, " ")} by ${event.updated_by || "investigator"}`;
    case "investigator_assigned":
      return `${event.investigator_name} from ${event.company_name} assigned to your claim`;
    case "ai_report_updated":
      return `AI analysis report generated (Risk: ${event.risk_score?.toFixed(1)})`;
    case "evidence_added":
      return `New evidence file added: ${event.file_name}`;
    case "action_added":
      return `Investigator recorded an action: ${event.action_type}`;
    case "fraud_flagged":
      return "⚠️ This claim has been flagged for potential fraud";
    default:
      return "Claim updated";
  }
}
