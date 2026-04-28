'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Users, Briefcase, ChevronRight } from 'lucide-react'

interface RoleSelectorModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function RoleSelectorModal({ open, onOpenChange }: RoleSelectorModalProps) {
  const [selectedRole, setSelectedRole] = useState<'customer' | 'investigator' | null>(null)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Sign In to ClaimLens AI</DialogTitle>
          <DialogDescription>Choose your role to continue</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Customer Option */}
          <Link href="/auth/customer">
            <Card className="p-4 cursor-pointer hover:shadow-lg transition-all hover:border-primary/50">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/10 rounded-lg">
                  <Users className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground">Customer</h3>
                  <p className="text-sm text-muted-foreground">File and track claims</p>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </div>
            </Card>
          </Link>

          {/* Investigator Option */}
          <Link href="/auth/investigator">
            <Card className="p-4 cursor-pointer hover:shadow-lg transition-all hover:border-primary/50">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-accent/10 rounded-lg">
                  <Briefcase className="w-6 h-6 text-accent" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground">Investigator</h3>
                  <p className="text-sm text-muted-foreground">Review and analyze claims</p>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </div>
            </Card>
          </Link>
        </div>
      </DialogContent>
    </Dialog>
  )
}
