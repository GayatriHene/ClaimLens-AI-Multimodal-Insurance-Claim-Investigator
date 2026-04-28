'use client'

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { INSURANCE_COMPANIES, type InsuranceCompany } from '@/lib/auth-types'
import { Building2 } from 'lucide-react'

interface InsuranceCompanySelectProps {
  value: InsuranceCompany | ''
  onChange: (value: InsuranceCompany) => void
  disabled?: boolean
}

export function InsuranceCompanySelect({ value, onChange, disabled = false }: InsuranceCompanySelectProps) {
  return (
    <Select value={value} onValueChange={(val) => onChange(val as InsuranceCompany)} disabled={disabled}>
      <SelectTrigger>
        <div className="flex items-center gap-2">
          <Building2 className="w-4 h-4" />
          <SelectValue placeholder="Select insurance company" />
        </div>
      </SelectTrigger>
      <SelectContent>
        {INSURANCE_COMPANIES.map((company) => (
          <SelectItem key={company} value={company}>
            {company}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
