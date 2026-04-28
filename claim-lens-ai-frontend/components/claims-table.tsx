'use client'

import Link from 'next/link'
import { format, parseISO, isValid } from 'date-fns'
import { ChevronRight, Clock, CheckCircle, XCircle, AlertCircle, FileSearch, Brain } from 'lucide-react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

interface ClaimsTableProps {
  claims: any[]
  isLoading?: boolean
  basePath: string
}

/** Safely parse a date from either a Date object, ISO string, or timestamp */
function safeFormatDate(val: any): string {
  if (!val) return '—'
  try {
    const d = val instanceof Date ? val : parseISO(String(val))
    return isValid(d) ? format(d, 'MMM dd, yyyy') : String(val).split('T')[0]
  } catch {
    return String(val).split('T')[0] || '—'
  }
}

/** Map status string to a nice badge */
function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; icon: React.ReactNode; className: string }> = {
    draft:        { label: 'Draft',         icon: <Clock className="w-3 h-3" />,       className: 'bg-slate-100 text-slate-700 border-slate-200' },
    submitted:    { label: 'Submitted',     icon: <CheckCircle className="w-3 h-3" />, className: 'bg-blue-100 text-blue-700 border-blue-200' },
    processing:   { label: 'Processing',    icon: <Brain className="w-3 h-3" />,       className: 'bg-violet-100 text-violet-700 border-violet-200' },
    in_review:    { label: 'Under Review',  icon: <FileSearch className="w-3 h-3" />,  className: 'bg-amber-100 text-amber-700 border-amber-200' },
    review:       { label: 'Under Review',  icon: <FileSearch className="w-3 h-3" />,  className: 'bg-amber-100 text-amber-700 border-amber-200' },
    approved:     { label: 'Approved',      icon: <CheckCircle className="w-3 h-3" />, className: 'bg-green-100 text-green-700 border-green-200' },
    rejected:     { label: 'Rejected',      icon: <XCircle className="w-3 h-3" />,    className: 'bg-red-100 text-red-700 border-red-200' },
    ai_analysis:  { label: 'AI Analysis',   icon: <Brain className="w-3 h-3" />,       className: 'bg-purple-100 text-purple-700 border-purple-200' },
  }
  const s = map[status?.toLowerCase?.()] ?? { label: status || 'Unknown', icon: <AlertCircle className="w-3 h-3" />, className: 'bg-gray-100 text-gray-600 border-gray-200' }
  return (
    <Badge variant="outline" className={`gap-1 ${s.className}`}>
      {s.icon}{s.label}
    </Badge>
  )
}

export function ClaimsTable({ claims, isLoading, basePath }: ClaimsTableProps) {
  if (isLoading) {
    return (
      <div className="border rounded-lg p-8 space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-16 bg-muted rounded animate-pulse" />
        ))}
      </div>
    )
  }

  if (claims.length === 0) {
    return (
      <div className="border rounded-lg p-8 text-center text-muted-foreground">
        <FileSearch className="w-8 h-8 mx-auto mb-2 opacity-40" />
        <p>No claims found</p>
      </div>
    )
  }

  return (
    <div className="border rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted">
            <TableHead>Claim #</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Investigator</TableHead>
            <TableHead className="text-right">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {claims.map((claim) => {
            // Support both API (snake_case) and legacy mock (camelCase) field names
            const id = claim.id
            const claimNumber = claim.claim_number || `#${String(claim.id).split('-')[1]?.toUpperCase() ?? claim.id}`
            const claimType = claim.claim_type || claim.claimType || '—'
            const dateVal = claim.incident_datetime || claim.accidentDate || claim.created_at
            const statusVal = claim.status || 'draft'
            const investigatorId = claim.assigned_investigator_id

            return (
              <TableRow key={id} className="hover:bg-muted/50 transition-colors">
                <TableCell className="font-medium font-mono text-sm">{claimNumber}</TableCell>
                <TableCell className="text-sm">{claimType}</TableCell>
                <TableCell className="text-sm text-muted-foreground">{safeFormatDate(dateVal)}</TableCell>
                <TableCell>
                  <StatusBadge status={statusVal} />
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {investigatorId ? (
                    <span className="text-green-600 font-medium">Assigned</span>
                  ) : (
                    <span className="text-muted-foreground">Unassigned</span>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <Link href={`${basePath}/${id}`}>
                    <Button variant="ghost" size="sm" className="gap-2">
                      View
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </Link>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
