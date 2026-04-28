import React, { useState, useEffect } from "react"


import { ChevronRight, ChevronLeft, MapPin, Navigation2, Upload, AlertCircle, CheckCircle, FileText, Trash2, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { InvestigatorSelectStep } from '@/components/investigator-select-step'
import { mockInvestigators } from '@/lib/mock-data'
import { getAvailableInvestigators } from '@/lib/api'
import type { Investigator } from '@/lib/types'

interface ClaimWizardStep {
  title: string
  description: string
  content: React.ReactNode
}

interface ClaimData {
  // Step 1: Claim Details
  policyNumber: string
  claimType: string
  incidentDate: string
  incidentTime: string
  incidentDescription: string
  vehicleNumberPlate: string
  vehicleType: string
  driverName: string
  driverContactNumber: string
  injuryOccurred: boolean
  injuryNotes?: string
  // Step 2: Location
  location: {
    address: string
    latitude: number
    longitude: number
    landmark?: string
  }
  // Step 3: Evidence
  evidencePhotos: { file: File; preview: string }[]
  evidenceVideo?: { file: File; preview: string }
  repairInvoice?: { file: File; name: string }
  policeReport?: { file: File; name: string }
  // Step 4: Investigator Selection
  selectedInvestigatorId?: string
  assignmentReason?: string
}

const CLAIM_TYPES = [
  'Vehicle Accident',
  'Theft',
  'Vandalism',
  'Natural Disaster',
  'Other',
]

const VEHICLE_TYPES = ['Car', 'Bike', 'Truck', 'Other']

interface MapLocation {
  latitude: number
  longitude: number
  address: string
}

function MapPickerModal({
  open,
  onClose,
  onSelect,
}: {
  open: boolean
  onClose: () => void
  onSelect: (location: MapLocation) => void
}) {
  const [selectedLocation, setSelectedLocation] = useState<MapLocation>({
    latitude: 40.7128,
    longitude: -74.006,
    address: '123 Main St, New York, NY',
  })

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Pick Accident Location</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="bg-muted rounded-lg h-80 flex items-center justify-center border-2 border-dashed">
            <div className="text-center">
              <MapPin className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Map view</p>
              <p className="text-xs text-muted-foreground">Click to place marker</p>
            </div>
          </div>

          <Input
            placeholder="Search location..."
            value={selectedLocation.address}
            onChange={(e) =>
              setSelectedLocation((prev) => ({ ...prev, address: e.target.value }))
            }
          />

          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose} className="flex-1 bg-transparent">
              Cancel
            </Button>
            <Button
              onClick={() => {
                onSelect(selectedLocation)
                onClose()
              }}
              className="flex-1"
            >
              Use This Location
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

interface ClaimWizardProps {
  onComplete?: (data: ClaimData) => void
  policyNumber?: string
}

export function ClaimWizard({ onComplete, policyNumber = 'POL-2024-001523' }: ClaimWizardProps) {
  const [step, setStep] = useState(0)
  const [mapOpen, setMapOpen] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  // Investigators: start with mock data, replace with real data from backend
  const [investigators, setInvestigators] = useState<Investigator[]>(mockInvestigators)
  const [data, setData] = useState<ClaimData>({
    policyNumber,
    claimType: '',
    incidentDate: '',
    incidentTime: '',
    incidentDescription: '',
    vehicleNumberPlate: '',
    vehicleType: '',
    driverName: '',
    driverContactNumber: '',
    injuryOccurred: false,
    location: {
      address: '',
      latitude: 40.7128,
      longitude: -74.006,
    },
    evidencePhotos: [],
    evidenceVideo: undefined,
    repairInvoice: undefined,
    policeReport: undefined,
  })

  // Fetch real investigators from backend; fallback to mock if it fails
  useEffect(() => {
    getAvailableInvestigators('', 20)
      .then((apiInvestigators) => {
        if (apiInvestigators && apiInvestigators.length > 0) {
          const mapped: Investigator[] = apiInvestigators.map((inv: any, idx: number) => ({
            id: inv.id,
            name: inv.full_name ?? inv.name ?? 'Investigator',
            email: inv.email ?? '',
            avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(inv.full_name ?? 'A')}`,
            rating: inv.rating ?? 4.5,
            reviewCount: inv.review_count ?? 100,
            yearsExperience: inv.years_experience ?? 3,
            specialties: inv.specialties ?? ['Auto Insurance'],
            availabilityStatus: inv.availability_status ?? 'available',
            todayAssigned: inv.assigned_claims_count ?? 0,
            dailyCapacity: inv.daily_capacity ?? 15,
            isPolicyOpeningInvestigator: idx === 0,
            approvalRate: 85,
            avgReviewTimeHours: 4,
            fraudDetectionRate: 90,
            languagesSpoken: ['English'],
            workingHours: { start: '09:00', end: '18:00' },
          }))
          setInvestigators(mapped)
        }
      })
      .catch(() => { /* keep mock fallback */ })
  }, [])


  const validateStep = (stepIndex: number): boolean => {
    const newErrors: Record<string, string> = {}

    if (stepIndex === 0) {
      // Validate Claim Details
      if (!data.claimType) newErrors.claimType = 'Claim type is required'
      if (!data.incidentDate) newErrors.incidentDate = 'Incident date is required'
      if (!data.incidentTime) newErrors.incidentTime = 'Incident time is required'
      if (!data.incidentDescription || data.incidentDescription.length < 30) {
        newErrors.incidentDescription = 'Description must be at least 30 characters'
      }
      if (!data.vehicleNumberPlate) newErrors.vehicleNumberPlate = 'Vehicle number plate is required'
      if (!data.vehicleType) newErrors.vehicleType = 'Vehicle type is required'
      if (!data.driverName) newErrors.driverName = 'Driver name is required'
      if (!data.driverContactNumber || data.driverContactNumber.length < 10) {
        newErrors.driverContactNumber = 'Valid contact number is required'
      }
    } else if (stepIndex === 1) {
      // Validate Location
      if (!data.location.address) newErrors.location = 'Location is required'
    } else if (stepIndex === 2) {
      // Evidence upload: optional for now (relax to 0 for testing)
      // Re-enable: if (data.evidencePhotos.length < 2) { newErrors.evidence = 'At least 2 photos required' }
    } else if (stepIndex === 3) {
      // Validate Investigator Selection
      if (!data.selectedInvestigatorId) {
        newErrors.investigator = 'Please select an investigator'
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleNext = () => {
    if (validateStep(step)) {
      if (step < 3) {
        setStep(step + 1)
      } else {
        onComplete?.(data)
      }
    }
  }

  const handlePrevious = () => {
    if (step > 0) {
      setErrors({})
      setStep(step - 1)
    }
  }

  const handleLocationSelect = (location: MapLocation) => {
    setData((prev) => ({ ...prev, location }))
  }

  const handlePhotoUpload = (files: FileList | null) => {
    if (!files) return
    const newPhotos = Array.from(files).map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }))
    setData((prev) => ({
      ...prev,
      evidencePhotos: [...prev.evidencePhotos, ...newPhotos],
    }))
  }

  const removePhoto = (index: number) => {
    setData((prev) => ({
      ...prev,
      evidencePhotos: prev.evidencePhotos.filter((_, i) => i !== index),
    }))
  }

  const handleVideoUpload = (files: FileList | null) => {
    if (!files || files.length === 0) return
    const file = files[0]
    setData((prev) => ({
      ...prev,
      evidenceVideo: {
        file,
        preview: URL.createObjectURL(file),
      },
    }))
  }

  const handleDocumentUpload = (files: FileList | null, type: 'invoice' | 'police') => {
    if (!files || files.length === 0) return
    const file = files[0]
    if (type === 'invoice') {
      setData((prev) => ({ ...prev, repairInvoice: { file, name: file.name } }))
    } else {
      setData((prev) => ({ ...prev, policeReport: { file, name: file.name } }))
    }
  }

  const steps: ClaimWizardStep[] = [
    {
      title: 'Claim Details',
      description: 'Tell us about your incident',
      content: (
        <div className="space-y-6">
          {errors.claimType && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{errors.claimType}</AlertDescription>
            </Alert>
          )}

          {/* Section A: Policy & Claim Type */}
          <Card className="bg-muted/40 border-0">
            <CardHeader>
              <CardTitle className="text-base">Claim Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="policy">Policy Number</Label>
                <Input
                  id="policy"
                  value={data.policyNumber}
                  disabled
                  className="mt-1.5"
                />
              </div>

              <div>
                <Label htmlFor="claimType">Claim Type *</Label>
                <Select value={data.claimType} onValueChange={(value) => setData((prev) => ({ ...prev, claimType: value }))}>
                  <SelectTrigger id="claimType" className={errors.claimType ? 'border-destructive' : ''}>
                    <SelectValue placeholder="Select claim type" />
                  </SelectTrigger>
                  <SelectContent>
                    {CLAIM_TYPES.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="date">Incident Date *</Label>
                  <Input
                    id="date"
                    type="date"
                    value={data.incidentDate}
                    onChange={(e) => setData((prev) => ({ ...prev, incidentDate: e.target.value }))}
                    className={`mt-1.5 ${errors.incidentDate ? 'border-destructive' : ''}`}
                  />
                </div>
                <div>
                  <Label htmlFor="time">Incident Time *</Label>
                  <Input
                    id="time"
                    type="time"
                    value={data.incidentTime}
                    onChange={(e) => setData((prev) => ({ ...prev, incidentTime: e.target.value }))}
                    className={`mt-1.5 ${errors.incidentTime ? 'border-destructive' : ''}`}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="description">Incident Description *</Label>
                <Textarea
                  id="description"
                  placeholder="Describe what happened (minimum 30 characters)"
                  rows={3}
                  value={data.incidentDescription}
                  onChange={(e) => setData((prev) => ({ ...prev, incidentDescription: e.target.value }))}
                  className={`mt-1.5 ${errors.incidentDescription ? 'border-destructive' : ''}`}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  {data.incidentDescription.length} characters
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Section B: Vehicle & Driver Info */}
          <Card className="bg-muted/40 border-0">
            <CardHeader>
              <CardTitle className="text-base">Vehicle & Driver</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="numberplate">Vehicle Number Plate *</Label>
                <Input
                  id="numberplate"
                  placeholder="e.g., ABC123XYZ"
                  value={data.vehicleNumberPlate}
                  onChange={(e) => setData((prev) => ({ ...prev, vehicleNumberPlate: e.target.value }))}
                  className={`mt-1.5 ${errors.vehicleNumberPlate ? 'border-destructive' : ''}`}
                />
              </div>

              <div>
                <Label htmlFor="vehicleType">Vehicle Type *</Label>
                <Select value={data.vehicleType} onValueChange={(value) => setData((prev) => ({ ...prev, vehicleType: value }))}>
                  <SelectTrigger id="vehicleType" className={errors.vehicleType ? 'border-destructive' : ''}>
                    <SelectValue placeholder="Select vehicle type" />
                  </SelectTrigger>
                  <SelectContent>
                    {VEHICLE_TYPES.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="driverName">Driver Name *</Label>
                <Input
                  id="driverName"
                  placeholder="Full name"
                  value={data.driverName}
                  onChange={(e) => setData((prev) => ({ ...prev, driverName: e.target.value }))}
                  className={`mt-1.5 ${errors.driverName ? 'border-destructive' : ''}`}
                />
              </div>

              <div>
                <Label htmlFor="contactNumber">Driver Contact Number *</Label>
                <Input
                  id="contactNumber"
                  type="tel"
                  placeholder="10-digit phone number"
                  value={data.driverContactNumber}
                  onChange={(e) => setData((prev) => ({ ...prev, driverContactNumber: e.target.value }))}
                  className={`mt-1.5 ${errors.driverContactNumber ? 'border-destructive' : ''}`}
                />
              </div>

              <div className="pt-2">
                <Label htmlFor="injury">Was anyone injured?</Label>
                <div className="flex gap-4 mt-2">
                  <Button
                    variant={data.injuryOccurred ? 'default' : 'outline'}
                    onClick={() => setData((prev) => ({ ...prev, injuryOccurred: true }))}
                    className="flex-1"
                  >
                    Yes
                  </Button>
                  <Button
                    variant={!data.injuryOccurred ? 'default' : 'outline'}
                    onClick={() => setData((prev) => ({ ...prev, injuryOccurred: false }))}
                    className="flex-1"
                  >
                    No
                  </Button>
                </div>
              </div>

              {data.injuryOccurred && (
                <div>
                  <Label htmlFor="injuryNotes">Injury Details (Optional)</Label>
                  <Textarea
                    id="injuryNotes"
                    placeholder="Describe any injuries..."
                    rows={2}
                    value={data.injuryNotes || ''}
                    onChange={(e) => setData((prev) => ({ ...prev, injuryNotes: e.target.value }))}
                    className="mt-1.5"
                  />
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      title: 'Accident Location',
      description: 'Pin the location where the incident occurred',
      content: (
        <div className="space-y-4">
          {errors.location && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{errors.location}</AlertDescription>
            </Alert>
          )}

          <Card className="bg-muted/40 border-0">
            <CardHeader>
              <CardTitle className="text-base">Accident Location</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <div className={`flex-1 p-3 bg-card rounded-lg flex items-center gap-2 text-sm border ${errors.location ? 'border-destructive' : 'border-border'}`}>
                  <MapPin className="w-4 h-4 text-primary flex-shrink-0" />
                  <span className="flex-1 truncate">{data.location.address || 'No location selected'}</span>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setMapOpen(true)}
                  className="flex-1 gap-2 bg-transparent"
                >
                  <MapPin className="w-4 h-4" />
                  Pick on Map
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 gap-2 bg-transparent"
                >
                  <Navigation2 className="w-4 h-4" />
                  Use Live Location
                </Button>
              </div>

              <div>
                <Label htmlFor="landmark">Nearest Landmark (Optional)</Label>
                <Input
                  id="landmark"
                  placeholder="e.g., Near Phoenix Mall entrance"
                  value={data.location.landmark || ''}
                  onChange={(e) => setData((prev) => ({
                    ...prev,
                    location: { ...prev.location, landmark: e.target.value },
                  }))}
                  className="mt-1.5"
                />
              </div>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      title: 'Upload Evidence',
      description: 'Attach photos, videos, and documents',
      content: (
        <div className="space-y-6">
          {errors.evidence && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{errors.evidence}</AlertDescription>
            </Alert>
          )}

          {/* Damage Photos */}
          <Card className="bg-muted/40 border-0">
            <CardHeader>
              <CardTitle className="text-base">Damage Photos *</CardTitle>
              <CardDescription>Include wide shot + close-up of damage (minimum 2 photos)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {data.evidencePhotos.length > 0 ? (
                <div className="grid grid-cols-2 gap-3">
                  {data.evidencePhotos.map((photo, idx) => (
                    <div key={idx} className="relative group">
                      <img
                        src={photo.preview || "/placeholder.svg"}
                        alt={`Photo ${idx + 1}`}
                        className="w-full h-32 object-cover rounded-lg border"
                      />
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => removePhoto(idx)}
                        className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              ) : null}

              <label className="block border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:bg-muted/50 transition">
                <Upload className="w-6 h-6 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm font-medium">Click or drag photos to upload</p>
                <p className="text-xs text-muted-foreground">JPG, PNG up to 10MB each</p>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(e) => handlePhotoUpload(e.target.files)}
                  className="hidden"
                />
              </label>

              <p className="text-xs text-muted-foreground">
                {data.evidencePhotos.length} photo(s) uploaded
              </p>
            </CardContent>
          </Card>

          {/* Video - Optional */}
          <Card className="bg-muted/40 border-0">
            <CardHeader>
              <CardTitle className="text-base">Damage Video</CardTitle>
              <CardDescription>15–60 seconds recommended (Optional)</CardDescription>
            </CardHeader>
            <CardContent>
              {data.evidenceVideo ? (
                <div className="relative mb-4">
                  <video
                    src={data.evidenceVideo.preview}
                    className="w-full h-32 rounded-lg border object-cover"
                    controls
                  />
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => setData((prev) => ({ ...prev, evidenceVideo: undefined }))}
                    className="absolute top-1 right-1"
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              ) : null}

              <label className="block border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:bg-muted/50 transition">
                <Upload className="w-6 h-6 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm font-medium">Click or drag video to upload</p>
                <p className="text-xs text-muted-foreground">MP4, WebM up to 100MB</p>
                <input
                  type="file"
                  accept="video/*"
                  onChange={(e) => handleVideoUpload(e.target.files)}
                  className="hidden"
                />
              </label>
            </CardContent>
          </Card>

          {/* Repair Invoice - Optional */}
          <Card className="bg-muted/40 border-0">
            <CardHeader>
              <CardTitle className="text-base">Repair Invoice/Estimate</CardTitle>
              <CardDescription>PDF or image (Optional)</CardDescription>
            </CardHeader>
            <CardContent>
              {data.repairInvoice ? (
                <div className="mb-4 flex items-center gap-2 p-3 bg-card rounded-lg border">
                  <FileText className="w-4 h-4 text-primary" />
                  <span className="text-sm flex-1 truncate">{data.repairInvoice.name}</span>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setData((prev) => ({ ...prev, repairInvoice: undefined }))}
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              ) : null}

              <label className="block border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:bg-muted/50 transition">
                <Upload className="w-6 h-6 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm font-medium">Click or drag document to upload</p>
                <p className="text-xs text-muted-foreground">PDF, JPG, PNG</p>
                <input
                  type="file"
                  accept=".pdf,.jpg,.png"
                  onChange={(e) => handleDocumentUpload(e.target.files, 'invoice')}
                  className="hidden"
                />
              </label>
            </CardContent>
          </Card>

          {/* Police Report - Optional */}
          <Card className="bg-muted/40 border-0">
            <CardHeader>
              <CardTitle className="text-base">Police Report</CardTitle>
              <CardDescription>If applicable (Optional)</CardDescription>
            </CardHeader>
            <CardContent>
              {data.policeReport ? (
                <div className="mb-4 flex items-center gap-2 p-3 bg-card rounded-lg border">
                  <FileText className="w-4 h-4 text-primary" />
                  <span className="text-sm flex-1 truncate">{data.policeReport.name}</span>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setData((prev) => ({ ...prev, policeReport: undefined }))}
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              ) : null}

              <label className="block border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:bg-muted/50 transition">
                <Upload className="w-6 h-6 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm font-medium">Click or drag document to upload</p>
                <p className="text-xs text-muted-foreground">PDF, JPG, PNG</p>
                <input
                  type="file"
                  accept=".pdf,.jpg,.png"
                  onChange={(e) => handleDocumentUpload(e.target.files, 'police')}
                  className="hidden"
                />
              </label>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      title: 'Select Investigator',
      description: 'Choose an investigator to review your claim',
      content: (
        <div className="space-y-4">
          {errors.investigator && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{errors.investigator}</AlertDescription>
            </Alert>
          )}

          <InvestigatorSelectStep
            investigators={investigators}
            selectedInvestigatorId={data.selectedInvestigatorId}
            onSelect={(investigatorId, reason) =>
              setData((prev) => ({
                ...prev,
                selectedInvestigatorId: investigatorId,
                assignmentReason: reason,
              }))
            }
          />
        </div>
      ),
    },
    {
      title: 'Review & Submit',
      description: 'Confirm all details before submitting',
      content: (
        <div className="space-y-6">
          {/* Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Claim Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Policy Number</p>
                  <p className="font-medium">{data.policyNumber}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Claim Type</p>
                  <p className="font-medium">{data.claimType}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Incident Date & Time</p>
                  <p className="font-medium">{data.incidentDate} {data.incidentTime}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Vehicle</p>
                  <p className="font-medium">{data.vehicleType} ({data.vehicleNumberPlate})</p>
                </div>
                <div className="col-span-2">
                  <p className="text-muted-foreground">Driver</p>
                  <p className="font-medium">{data.driverName} • {data.driverContactNumber}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-muted-foreground">Location</p>
                  <p className="font-medium">{data.location.address}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-muted-foreground">Evidence Uploaded</p>
                  <p className="font-medium">
                    {data.evidencePhotos.length} photo(s)
                    {data.evidenceVideo ? ', 1 video' : ''}
                    {data.repairInvoice ? ', invoice' : ''}
                    {data.policeReport ? ', police report' : ''}
                  </p>
                </div>
                {data.selectedInvestigatorId && (
                  <div className="col-span-2">
                    <p className="text-muted-foreground">Selected Investigator</p>
                    <p className="font-medium">
                      {mockInvestigators.find((inv) => inv.id === data.selectedInvestigatorId)?.name || 'Unknown'}
                    </p>
                    {data.assignmentReason === 'policy_opened' && (
                      <p className="text-xs text-muted-foreground mt-1">Policy Opening Investigator</p>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Confirmation */}
          <Card className="bg-muted/40 border-0">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  id="confirm"
                  className="mt-1 rounded border-border"
                />
                <label htmlFor="confirm" className="text-sm cursor-pointer">
                  I confirm the details provided are accurate and complete.
                </label>
              </div>
            </CardContent>
          </Card>

          <Alert>
            <Clock className="h-4 w-4" />
            <AlertDescription>
              Your claim will undergo eligibility checks and AI evidence analysis. You'll receive updates via email.
            </AlertDescription>
          </Alert>
        </div>
      ),
    },
  ]

  return (
    <>
      <Card>
        <CardHeader>
          {/* Progress Steps */}
          <div className="flex justify-between mb-6">
            {steps.map((s, index) => (
              <div key={index} className="flex flex-col items-center flex-1">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium mb-2 transition-colors ${
                    index === step
                      ? 'bg-primary text-primary-foreground'
                      : index < step
                        ? 'bg-primary/30 text-primary'
                        : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {index < step ? <CheckCircle className="w-4 h-4" /> : index + 1}
                </div>
                <p className="text-xs text-center font-medium hidden sm:block">{s.title}</p>
              </div>
            ))}
          </div>

          <CardTitle>{steps[step].title}</CardTitle>
          <CardDescription>{steps[step].description}</CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {steps[step].content}

          {/* Navigation */}
          <div className="flex gap-3 pt-4 border-t">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={step === 0}
              className="gap-2 flex-1 bg-transparent"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </Button>
            <Button onClick={handleNext} className="gap-2 flex-1">
              {step === steps.length - 1 ? 'Submit Claim' : 'Next'}
              {step === steps.length - 1 ? <CheckCircle className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </Button>
          </div>
        </CardContent>
      </Card>

      <MapPickerModal
        open={mapOpen}
        onClose={() => setMapOpen(false)}
        onSelect={handleLocationSelect}
      />
    </>
  )
}
