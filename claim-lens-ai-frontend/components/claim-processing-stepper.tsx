'use client'

import { useState, useEffect } from 'react'
import { CheckCircle, Clock, Loader, AlertCircle } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface ProcessingStep {
  id: string
  label: string
  description: string
  status: 'pending' | 'processing' | 'completed' | 'failed'
  startTime?: Date
  completedTime?: Date
}

interface ClaimProcessingStepperProps {
  claimId: string
  steps: ProcessingStep[]
}

export function ClaimProcessingStepper({ claimId, steps }: ClaimProcessingStepperProps) {
  const [animatedSteps, setAnimatedSteps] = useState(steps)

  useEffect(() => {
    setAnimatedSteps(steps)
  }, [steps])

  const getIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-600" />
      case 'processing':
        return <Loader className="w-5 h-5 text-primary animate-spin" />
      case 'failed':
        return <AlertCircle className="w-5 h-5 text-destructive" />
      default:
        return <Clock className="w-5 h-5 text-muted-foreground" />
    }
  }

  const formatTime = (date: Date | undefined) => {
    if (!date) return ''
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Claim Processing Status</CardTitle>
        <CardDescription>Claim ID: {claimId}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {animatedSteps.map((step, idx) => (
            <div key={step.id} className="animate-fade-in">
              <div className="flex gap-4 items-start">
                <div className="mt-1 flex-shrink-0">
                  {getIcon(step.status)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className={`font-medium ${step.status === 'pending' ? 'text-muted-foreground' : ''}`}>
                        {step.label}
                      </p>
                      <p className="text-sm text-muted-foreground">{step.description}</p>
                    </div>
                    {step.completedTime && (
                      <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">
                        {formatTime(step.completedTime)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              {idx < animatedSteps.length - 1 && (
                <div className={`ml-2.5 h-8 border-l-2 ${
                  step.status === 'completed' ? 'border-green-600' : 'border-muted'
                } my-1`} />
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
