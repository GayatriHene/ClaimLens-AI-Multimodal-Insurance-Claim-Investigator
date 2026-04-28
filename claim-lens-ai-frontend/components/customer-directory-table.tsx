'use client'

import { useState } from 'react'
import { Search, Eye } from 'lucide-react'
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
import Link from 'next/link'

interface Customer {
  customerId: string
  name: string
  totalClaims: number
  approved: number
  rejected: number
  fraudFlagged: number
  lastClaimDate: Date
}

interface CustomerDirectoryTableProps {
  customers: Customer[]
}

export function CustomerDirectoryTable({ customers }: CustomerDirectoryTableProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [fraudFilter, setFraudFilter] = useState<string>('all')

  const filteredCustomers = customers.filter((customer) => {
    if (searchTerm && !customer.name.toLowerCase().includes(searchTerm.toLowerCase()) && !customer.customerId.includes(searchTerm)) {
      return false
    }
    if (fraudFilter === 'flagged' && customer.fraudFlagged === 0) return false
    if (fraudFilter === 'clean' && customer.fraudFlagged > 0) return false
    return true
  })

  const sortedCustomers = filteredCustomers.sort(
    (a, b) => (b.fraudFlagged || 0) - (a.fraudFlagged || 0)
  )

  return (
    <Card>
      <CardHeader>
        <CardTitle>Customer Directory</CardTitle>
        <CardDescription>View customers and their claim history</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by name or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={fraudFilter} onValueChange={setFraudFilter}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="Filter" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Customers</SelectItem>
              <SelectItem value="flagged">Fraud Flagged</SelectItem>
              <SelectItem value="clean">Clean</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Table */}
        <div className="border rounded-lg overflow-hidden">
          {sortedCustomers.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-muted-foreground">No customers found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="px-4 py-3 text-left text-sm font-semibold">Name</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">ID</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Total</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Approved</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Rejected</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Fraud</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Last Claim</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {sortedCustomers.map((customer) => (
                    <tr key={customer.customerId} className="hover:bg-muted/50 transition-colors animate-fade-in">
                      <td className="px-4 py-3 text-sm font-medium">{customer.name}</td>
                      <td className="px-4 py-3 text-sm font-mono text-muted-foreground">{customer.customerId}</td>
                      <td className="px-4 py-3 text-sm">{customer.totalClaims}</td>
                      <td className="px-4 py-3 text-sm">
                        <span className="text-green-600 dark:text-green-400">{customer.approved}</span>
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <span className="text-red-600 dark:text-red-400">{customer.rejected}</span>
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {customer.fraudFlagged > 0 ? (
                          <span className="px-2 py-1 rounded-full text-xs bg-yellow-100 dark:bg-yellow-950 text-yellow-700 dark:text-yellow-400">
                            {customer.fraudFlagged}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">
                        {customer.lastClaimDate.toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <Link href={`/app/investigator/customers/${customer.customerId}`}>
                          <Button variant="outline" size="sm" className="gap-1 bg-transparent">
                            <Eye className="w-3 h-3" />
                            Open
                          </Button>
                        </Link>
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
  )
}
