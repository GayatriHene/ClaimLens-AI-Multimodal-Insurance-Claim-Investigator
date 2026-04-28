'use client'

import { Card, CardContent, CardHeader } from '@/components/ui/card'

interface SkeletonLoaderProps {
  count?: number
  type?: 'card' | 'table' | 'list'
}

export function SkeletonLoader({ count = 3, type = 'card' }: SkeletonLoaderProps) {
  if (type === 'card') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(count)].map((_, i) => (
          <Card key={i} className="animate-shimmer">
            <CardHeader>
              <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-muted rounded w-1/2"></div>
            </CardHeader>
            <CardContent>
              <div className="h-8 bg-muted rounded w-1/4 mb-2"></div>
              <div className="h-3 bg-muted rounded w-2/3"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (type === 'table') {
    return (
      <div className="border rounded-lg overflow-hidden">
        <div className="bg-muted h-12 px-6 flex items-center gap-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-4 bg-card rounded w-20 animate-shimmer"></div>
          ))}
        </div>
        {[...Array(count)].map((_, i) => (
          <div key={i} className="border-t px-6 py-4 flex items-center gap-4 animate-shimmer">
            {[...Array(5)].map((_, j) => (
              <div key={j} className="h-4 bg-muted rounded flex-1"></div>
            ))}
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {[...Array(count)].map((_, i) => (
        <div key={i} className="flex gap-3 animate-shimmer">
          <div className="h-10 w-10 bg-muted rounded-lg flex-shrink-0"></div>
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-muted rounded w-3/4"></div>
            <div className="h-3 bg-muted rounded w-1/2"></div>
          </div>
        </div>
      ))}
    </div>
  )
}
