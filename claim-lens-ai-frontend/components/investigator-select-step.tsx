'use client'

import React, { useState } from 'react'
import { Star, Award, Clock, Users, MapPin, MessageCircle, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Investigator } from '@/lib/types'

interface InvestigatorSelectStepProps {
  investigators: Investigator[]
  selectedInvestigatorId?: string
  onSelect: (investigatorId: string, reason: string) => void
}

export function InvestigatorSelectStep({
  investigators,
  selectedInvestigatorId,
  onSelect,
}: InvestigatorSelectStepProps) {
  const [selectedProfile, setSelectedProfile] = useState<Investigator | null>(null)

  // Sort investigators: policy opener first, then by rating
  const sortedInvestigators = [...investigators].sort((a, b) => {
    if (a.isPolicyOpeningInvestigator) return -1
    if (b.isPolicyOpeningInvestigator) return 1
    return b.rating - a.rating
  })

  const recommended = sortedInvestigators.find((inv) => inv.isPolicyOpeningInvestigator)
  const others = sortedInvestigators.filter((inv) => !inv.isPolicyOpeningInvestigator)

  return (
    <div className="space-y-6">
      {/* Recommended Investigator */}
      {recommended && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-semibold">Recommended for You</h3>
            <Badge variant="default">Policy Advisor</Badge>
          </div>

          <InvestigatorCard
            investigator={recommended}
            isSelected={selectedInvestigatorId === recommended.id}
            isRecommended={true}
            onSelect={() => onSelect(recommended.id, 'policy_opened')}
            onViewProfile={() => setSelectedProfile(recommended)}
          />
        </div>
      )}

      {/* Other Investigators */}
      {others.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-lg font-semibold">Other Experienced Investigators</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {others.map((investigator) => (
              <InvestigatorCard
                key={investigator.id}
                investigator={investigator}
                isSelected={selectedInvestigatorId === investigator.id}
                onSelect={() => onSelect(investigator.id, 'rating_based')}
                onViewProfile={() => setSelectedProfile(investigator)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Profile Modal */}
      {selectedProfile && (
        <InvestigatorProfileModal
          investigator={selectedProfile}
          isSelected={selectedInvestigatorId === selectedProfile.id}
          onSelect={() => {
            onSelect(selectedProfile.id, 'rating_based')
            setSelectedProfile(null)
          }}
          onClose={() => setSelectedProfile(null)}
        />
      )}
    </div>
  )
}

interface InvestigatorCardProps {
  investigator: Investigator
  isSelected: boolean
  isRecommended?: boolean
  onSelect: () => void
  onViewProfile: () => void
}

function InvestigatorCard({
  investigator,
  isSelected,
  isRecommended,
  onSelect,
  onViewProfile,
}: InvestigatorCardProps) {
  const capacityPercent = (investigator.todayAssigned / investigator.dailyCapacity) * 100
  const capacityColor =
    capacityPercent < 70 ? 'bg-green-500' : capacityPercent < 90 ? 'bg-amber-500' : 'bg-red-500'

  return (
    <Card
      className={`cursor-pointer transition-all duration-200 ${
        isSelected
          ? 'border-primary bg-primary/5 shadow-lg ring-2 ring-primary'
          : 'hover:border-primary/50 hover:shadow-md'
      } ${isRecommended ? 'border-primary/50' : ''}`}
    >
      <CardContent className="pt-6">
        <div className="space-y-4">
          {/* Header - Avatar + Name + Rating */}
          <div className="flex gap-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center flex-shrink-0">
              {investigator.avatarUrl ? (
                <img
                  src={investigator.avatarUrl || "/placeholder.svg"}
                  alt={investigator.name}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <span className="text-lg font-bold text-white">{investigator.name.charAt(0)}</span>
              )}
            </div>

            <div className="flex-1">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="font-semibold text-base">{investigator.name}</h4>
                  <p className="text-sm text-muted-foreground">Claims Adjuster</p>
                </div>
                {isRecommended && <Badge variant="secondary">Recommended</Badge>}
              </div>

              {/* Rating */}
              <div className="flex items-center gap-1 mt-1">
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${
                        i < Math.floor(investigator.rating) ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm font-medium">{investigator.rating}</span>
                <span className="text-xs text-muted-foreground">({investigator.reviewCount.toLocaleString()} reviews)</span>
              </div>
            </div>
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-2">
            {isRecommended && <Badge variant="outline">Opened your policy</Badge>}
            {investigator.rating >= 4.8 && <Badge variant="outline">Top rated</Badge>}
            {investigator.availabilityStatus === 'available' && (
              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                Available now
              </Badge>
            )}
          </div>

          {/* Workload */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Today's Workload</span>
              <span className="font-medium">
                {investigator.todayAssigned}/{investigator.dailyCapacity} claims
              </span>
            </div>
            <div className="w-full bg-muted rounded-full h-2">
              <div className={`h-full rounded-full ${capacityColor}`} style={{ width: `${capacityPercent}%` }} />
            </div>
            <p className="text-xs text-muted-foreground">
              {investigator.dailyCapacity - investigator.todayAssigned} slots remaining
            </p>
          </div>

          {/* Experience */}
          <div className="flex gap-4 text-sm">
            <div className="flex items-center gap-1 text-muted-foreground">
              <Clock className="w-4 h-4" />
              <span>{investigator.yearsExperience} years</span>
            </div>
            {investigator.specialties[0] && (
              <div className="flex items-center gap-1 text-muted-foreground">
                <Award className="w-4 h-4" />
                <span>{investigator.specialties[0]}</span>
              </div>
            )}
          </div>

          {/* CTAs */}
          <div className="flex gap-2 pt-2">
            <Button
              onClick={onSelect}
              className="flex-1"
              variant={isSelected ? 'default' : 'outline'}
            >
              {isSelected ? (
                <>
                  <Check className="w-4 h-4 mr-1" />
                  Selected
                </>
              ) : (
                'Select'
              )}
            </Button>
            <Button variant="ghost" onClick={onViewProfile} className="px-3">
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

interface InvestigatorProfileModalProps {
  investigator: Investigator
  isSelected: boolean
  onSelect: () => void
  onClose: () => void
}

function InvestigatorProfileModal({
  investigator,
  isSelected,
  onSelect,
  onClose,
}: InvestigatorProfileModalProps) {
  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Investigator Profile</DialogTitle>
          <DialogDescription>View complete details about this investigator</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Header */}
          <div className="flex gap-4">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center flex-shrink-0">
              {investigator.avatarUrl ? (
                <img
                  src={investigator.avatarUrl || "/placeholder.svg"}
                  alt={investigator.name}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <span className="text-2xl font-bold text-white">{investigator.name.charAt(0)}</span>
              )}
            </div>

            <div className="flex-1">
              <h3 className="text-xl font-semibold">{investigator.name}</h3>
              <p className="text-muted-foreground">Claims Adjuster</p>

              <div className="flex items-center gap-2 mt-2">
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.floor(investigator.rating) ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground'
                      }`}
                    />
                  ))}
                </div>
                <span className="font-semibold">{investigator.rating}</span>
                <span className="text-sm text-muted-foreground">({investigator.reviewCount.toLocaleString()} reviews)</span>
              </div>
            </div>
          </div>

          {/* Performance Stats */}
          <div className="grid grid-cols-3 gap-4">
            <Card className="bg-muted/50 border-0">
              <CardContent className="pt-4">
                <p className="text-2xl font-bold text-primary">{investigator.approvalRate}%</p>
                <p className="text-xs text-muted-foreground mt-1">Approval Rate</p>
              </CardContent>
            </Card>
            <Card className="bg-muted/50 border-0">
              <CardContent className="pt-4">
                <p className="text-2xl font-bold text-primary">{investigator.avgReviewTimeHours}h</p>
                <p className="text-xs text-muted-foreground mt-1">Avg Review Time</p>
              </CardContent>
            </Card>
            <Card className="bg-muted/50 border-0">
              <CardContent className="pt-4">
                <p className="text-2xl font-bold text-primary">{investigator.fraudDetectionRate}%</p>
                <p className="text-xs text-muted-foreground mt-1">Fraud Detection</p>
              </CardContent>
            </Card>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-semibold text-muted-foreground">Experience</p>
              <p className="text-base font-medium mt-1">{investigator.yearsExperience} years</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-muted-foreground">Status</p>
              <div className="mt-1">
                <Badge
                  variant={
                    investigator.availabilityStatus === 'available'
                      ? 'default'
                      : investigator.availabilityStatus === 'busy'
                        ? 'secondary'
                        : 'outline'
                  }
                >
                  {investigator.availabilityStatus.charAt(0).toUpperCase() + investigator.availabilityStatus.slice(1)}
                </Badge>
              </div>
            </div>

            <div className="col-span-2">
              <p className="text-sm font-semibold text-muted-foreground">Specialties</p>
              <div className="flex flex-wrap gap-2 mt-2">
                {investigator.specialties.map((spec) => (
                  <Badge key={spec} variant="outline">
                    {spec}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="col-span-2">
              <p className="text-sm font-semibold text-muted-foreground">Languages</p>
              <div className="flex flex-wrap gap-2 mt-2">
                {(investigator.languagesSpoken || []).map((lang) => (
                  <Badge key={lang} variant="outline">
                    {lang}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="col-span-2">
              <p className="text-sm font-semibold text-muted-foreground">Working Hours</p>
              <p className="text-base font-medium mt-1">
                {investigator.workingHours?.start} - {investigator.workingHours?.end}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4 border-t">
            <Button onClick={onClose} variant="outline" className="flex-1 bg-transparent">
              Cancel
            </Button>
            <Button onClick={onSelect} className="flex-1">
              {isSelected ? 'Already Selected' : 'Select This Investigator'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// Import Check icon from lucide-react
import { Check } from 'lucide-react'
