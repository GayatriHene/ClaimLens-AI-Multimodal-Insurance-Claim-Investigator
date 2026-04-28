'use client'

import { useState } from 'react'
import { Search, Filter, Download } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Claim } from '@/lib/types'

interface InvestigatorHistoryTableProps {
  claims: Claim[]
  onViewReport?: (claimId: string) => void
}

export function InvestigatorHistoryTable({ claims, onViewReport }: InvestigatorHistoryTableProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [decisionFilter, setDecisionFilter] = useState<string>('all')
  const [fraudFilter, setFraudFilter] = useState<string>('all')

  const filteredClaims = claims.filter((claim) => {
    if (searchTerm && !claim.id.toLowerCase().includes(searchTerm.toLowerCase())) return false
    if (decisionFilter !== 'all' && claim.status !== decisionFilter) return false
    if (fraudFilter === 'flagged' && claim.riskLevel !== 'high') return false
    if (fraudFilter === 'clean' && claim.riskLevel === 'high') return false
    return true
  })

  const stats = [
    {
      label: 'Total Reviewed',
      value: claims.length,
    },
    {
      label: 'Approved',
      value: claims.filter((c) => c.status === 'approved').length,
    },
    {
      label: 'Rejected',
      value: claims.filter((c) => c.status === 'rejected').length,
    },
    {
      label: 'Fraud Flagged',
      value: claims.filter((c) => c.riskLevel === 'high').length,
    },
  ]

  const avgReviewTime = Math.round(
    claims.reduce((acc, claim) => {
      if (claim.updatedAt && claim.createdAt) {
        const diff = claim.updatedAt.getTime() - claim.createdAt.getTime()
        return acc + diff
      }
      return acc
    }, 0) / claims.length / 1000 / 60
  )

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="bg-muted/40 border-0">
            <CardContent className="pt-6">
              <p className="text-xs text-muted-foreground">{stat.label}</p>
              <p className="text-2xl font-bold mt-2">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Avg Review Time */}
      <Card className="bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800">
        <CardContent className="pt-6">
          <p className="text-sm text-muted-foreground">Average Review Time</p>
          <p className="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1">{avgReviewTime} min</p>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle>My Reviewed Claims</CardTitle>
          <CardDescription>All claims reviewed by you</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search claim ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={decisionFilter} onValueChange={setDecisionFilter}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Decision" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Decisions</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
            <Select value={fraudFilter} onValueChange={setFraudFilter}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Fraud" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Claims</SelectItem>
                <SelectItem value="flagged">Fraud Flagged</SelectItem>
                <SelectItem value="clean">Clean</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Table */}
          <div className="border rounded-lg overflow-hidden">
            {filteredClaims.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-muted-foreground">No claims found</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="px-4 py-3 text-left text-sm font-semibold">Claim ID</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold">Customer</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold">Decision</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold">Fraud Flag</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold">Date</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold">Evidence</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {filteredClaims.map((claim) => (
                      <tr key={claim.id} className="hover:bg-muted/50 transition-colors animate-fade-in">
                        <td className="px-4 py-3 text-sm font-mono">{claim.id}</td>
                        <td className="px-4 py-3 text-sm">Customer {claim.customerId}</td>
                        <td className="px-4 py-3 text-sm">
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium ${
                              claim.status === 'approved'
                                ? 'bg-green-100 dark:bg-green-950 text-green-700 dark:text-green-400'
                                : 'bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-400'
                            }`}
                          >
                            {claim.status === 'approved' ? 'Approved' : 'Rejected'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm">
                          {claim.riskLevel === 'high' ? (
                            <span className="px-2 py-1 rounded-full text-xs bg-yellow-100 dark:bg-yellow-950 text-yellow-700 dark:text-yellow-400">
                              Yes
                            </span>
                          ) : (
                            <span className="text-muted-foreground">No</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-sm text-muted-foreground">
                          {claim.updatedAt?.toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3 text-sm">{claim.evidence?.length || 0} file(s)</td>
                        <td className="px-4 py-3 text-sm">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onViewReport?.(claim.id)}
                            className="gap-1 bg-transparent"
                          >
                            <Download className="w-3 h-3" />
                            Report
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
