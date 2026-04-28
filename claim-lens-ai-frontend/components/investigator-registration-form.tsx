'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { OTPInput } from '@/components/otp-input'
import { InsuranceCompanySelect } from '@/components/insurance-company-select'
import { useToast } from '@/hooks/use-toast'
import { authUtils, validateEmail, validatePhoneNumber } from '@/lib/auth-utils'
import { type InvestigatorRegistrationData, type InsuranceCompany } from '@/lib/auth-types'
import { useAuthStore } from '@/lib/useAuthStore'
import { Mail, Phone, Badge, AlertCircle, CheckCircle } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'

interface InvestigatorRegistrationFormProps {
  onSuccess?: () => void
}

export function InvestigatorRegistrationForm({ onSuccess }: InvestigatorRegistrationFormProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [otpSent, setOtpSent] = useState(false)
  const [devOtp, setDevOtp] = useState('')
  const [formData, setFormData] = useState<InvestigatorRegistrationData>({
    fullName: '',
    email: '',
    investigatorId: '',
    companyName: '' as InsuranceCompany,
    phoneNumber: '',
    otp: '',
  })

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || ''

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}
    if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required'
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required'
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Invalid email address'
    }
    if (!formData.investigatorId.trim()) newErrors.investigatorId = 'Investigator ID is required'
    if (!formData.companyName) newErrors.companyName = 'Company is required'
    if (!formData.phoneNumber) {
      newErrors.phoneNumber = 'Phone number is required'
    } else if (!validatePhoneNumber(formData.phoneNumber)) {
      newErrors.phoneNumber = 'Phone number must be 10 digits'
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // STEP 1: Register (or skip if exists) & request OTP
  const handleRegisterAndRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateForm()) return
    setIsLoading(true)
    try {
      // Try to register — ignore 409 Conflict (already registered)
      console.log('[INV-REGISTER] Registering:', formData.email)
      const registerRes = await fetch(`${apiUrl}/api/auth/investigator/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          investigator_id: formData.investigatorId,
          full_name: formData.fullName,
          email: formData.email,
          phone_number: formData.phoneNumber,
          company_name: formData.companyName,
          years_experience: 5,
          daily_capacity: 3,
        }),
      })

      if (!registerRes.ok) {
        const err = await registerRes.json()
        if (registerRes.status !== 409) {
          throw new Error(err.detail || 'Registration failed')
        }
        console.log('[INV-REGISTER] Account already exists, proceeding to OTP...')
      } else {
        console.log('[INV-REGISTER] Registration successful')
      }

      // Request OTP
      console.log('[INV-REGISTER] Requesting OTP for:', formData.email)
      const otpRes = await fetch(`${apiUrl}/api/auth/investigator/request-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email_or_phone: formData.email }),
      })

      if (!otpRes.ok) {
        const err = await otpRes.json()
        throw new Error(err.detail || 'Failed to request OTP')
      }

      const otpData = await otpRes.json()
      console.log('[INV-REGISTER] OTP response:', otpData)

      if (otpData.otp) {
        setDevOtp(String(otpData.otp))
        setFormData(prev => ({ ...prev, otp: String(otpData.otp) }))
        toast({
          title: '🛠 Dev Mode: OTP received',
          description: `Your OTP is: ${otpData.otp} (pre-filled below)`,
        })
      } else {
        toast({ title: 'OTP Sent!', description: `Check your email at ${formData.email}` })
      }

      setOtpSent(true)
    } catch (error: any) {
      console.error('[INV-REGISTER] Error:', error)
      toast({ title: 'Error', description: error.message || 'Registration failed', variant: 'destructive' })
    } finally {
      setIsLoading(false)
    }
  }

  // STEP 2: Verify OTP
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.otp || formData.otp.length < 6) {
      setErrors({ otp: 'Please enter the 6-digit OTP' })
      return
    }
    setIsLoading(true)
    try {
      console.log('[INV-REGISTER] Verifying OTP:', formData.otp)
      const tokenRes = await fetch(`${apiUrl}/api/auth/investigator/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email_or_phone: formData.email,
          otp: formData.otp,
          user_type: 'investigator',
        }),
      })
      if (!tokenRes.ok) {
        const err = await tokenRes.json()
        throw new Error(err.detail || 'Invalid OTP')
      }

      const tokenData = await tokenRes.json()
      const accessToken = tokenData.access_token
      localStorage.setItem('access_token', accessToken)

      const setUser = useAuthStore.getState().setUser
      setUser({
        role: 'investigator',
        fullName: formData.fullName,
        email: formData.email,
        investigatorId: formData.investigatorId,
        phoneNumber: formData.phoneNumber,
      })

      authUtils.saveInvestigatorProfile({
        role: 'investigator' as const,
        fullName: formData.fullName,
        email: formData.email,
        investigatorId: formData.investigatorId,
        company: formData.companyName,
        phone: formData.phoneNumber,
      })

      toast({ title: 'Success!', description: 'Your investigator account is ready. Welcome to ClaimLens AI!' })
      setTimeout(() => router.push('/app/investigator/dashboard'), 500)
    } catch (error: any) {
      console.error('[INV-REGISTER] OTP Error:', error)
      toast({ title: 'Error', description: error.message || 'OTP verification failed', variant: 'destructive' })
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (field: keyof InvestigatorRegistrationData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }))
  }

  const containerVariants = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.05 } } }
  const itemVariants = { hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0 } }

  return (
    <form onSubmit={otpSent ? handleVerifyOtp : handleRegisterAndRequestOtp} className="space-y-4">
      <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-4">

        {/* Registration fields — locked once OTP sent */}
        <motion.div variants={itemVariants} className="space-y-2">
          <Label htmlFor="fullName">Full Name *</Label>
          <Input
            id="fullName"
            placeholder="Jane Smith"
            value={formData.fullName}
            onChange={(e) => handleInputChange('fullName', e.target.value)}
            disabled={isLoading || otpSent}
            className={errors.fullName ? 'border-destructive' : ''}
          />
          {errors.fullName && (
            <Alert variant="destructive" className="py-2 px-3">
              <AlertCircle className="h-3 w-3" />
              <AlertDescription className="text-xs">{errors.fullName}</AlertDescription>
            </Alert>
          )}
        </motion.div>

        <motion.div variants={itemVariants} className="space-y-2">
          <Label htmlFor="email">Email ID *</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-3 w-4 h-4 text-muted-foreground pointer-events-none" />
            <Input
              id="email"
              type="email"
              placeholder="jane@example.com"
              value={formData.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              disabled={isLoading || otpSent}
              className={`pl-9 ${errors.email ? 'border-destructive' : ''}`}
            />
          </div>
          {errors.email && (
            <Alert variant="destructive" className="py-2 px-3">
              <AlertCircle className="h-3 w-3" />
              <AlertDescription className="text-xs">{errors.email}</AlertDescription>
            </Alert>
          )}
        </motion.div>

        <motion.div variants={itemVariants} className="space-y-2">
          <Label htmlFor="investigatorId">Unique Investigator ID *</Label>
          <div className="relative">
            <Badge className="absolute left-3 top-3 w-4 h-4 text-muted-foreground pointer-events-none" />
            <Input
              id="investigatorId"
              placeholder="INV-2024-001"
              value={formData.investigatorId}
              onChange={(e) => handleInputChange('investigatorId', e.target.value)}
              disabled={isLoading || otpSent}
              className={`pl-9 ${errors.investigatorId ? 'border-destructive' : ''}`}
            />
          </div>
          {errors.investigatorId && (
            <Alert variant="destructive" className="py-2 px-3">
              <AlertCircle className="h-3 w-3" />
              <AlertDescription className="text-xs">{errors.investigatorId}</AlertDescription>
            </Alert>
          )}
        </motion.div>

        <motion.div variants={itemVariants} className="space-y-2">
          <Label>Company Name *</Label>
          <InsuranceCompanySelect
            value={formData.companyName}
            onChange={(value) => handleInputChange('companyName', value)}
            disabled={isLoading || otpSent}
          />
          {errors.companyName && (
            <Alert variant="destructive" className="py-2 px-3">
              <AlertCircle className="h-3 w-3" />
              <AlertDescription className="text-xs">{errors.companyName}</AlertDescription>
            </Alert>
          )}
        </motion.div>

        <motion.div variants={itemVariants} className="space-y-2">
          <Label htmlFor="phone">Phone Number *</Label>
          <div className="relative">
            <Phone className="absolute left-3 top-3 w-4 h-4 text-muted-foreground pointer-events-none" />
            <Input
              id="phone"
              type="tel"
              placeholder="9876543210"
              value={formData.phoneNumber}
              onChange={(e) => handleInputChange('phoneNumber', e.target.value.replace(/\D/g, '').slice(0, 10))}
              disabled={isLoading || otpSent}
              className={`pl-9 ${errors.phoneNumber ? 'border-destructive' : ''}`}
            />
          </div>
          {errors.phoneNumber && (
            <Alert variant="destructive" className="py-2 px-3">
              <AlertCircle className="h-3 w-3" />
              <AlertDescription className="text-xs">{errors.phoneNumber}</AlertDescription>
            </Alert>
          )}
        </motion.div>

        {/* OTP — shown only after Step 1 */}
        {otpSent && (
          <motion.div variants={itemVariants} className="space-y-2" initial="hidden" animate="visible">
            <Label htmlFor="otp">
              Enter OTP{' '}
              {devOtp && <span className="text-green-500 text-xs ml-1">(pre-filled from dev response)</span>}
            </Label>
            {devOtp && (
              <Alert className="py-2 px-3 border-green-500/50 bg-green-500/10">
                <CheckCircle className="h-3 w-3 text-green-500" />
                <AlertDescription className="text-xs text-green-600">
                  Dev mode: OTP <strong>{devOtp}</strong> has been pre-filled for you.
                </AlertDescription>
              </Alert>
            )}
            <OTPInput
              value={formData.otp || ''}
              onChange={(value) => handleInputChange('otp', value)}
              disabled={isLoading}
            />
            {errors.otp && (
              <Alert variant="destructive" className="py-2 px-3">
                <AlertCircle className="h-3 w-3" />
                <AlertDescription className="text-xs">{errors.otp}</AlertDescription>
              </Alert>
            )}
            <p
              className="text-xs text-muted-foreground text-center cursor-pointer hover:underline"
              onClick={() => { setOtpSent(false); setDevOtp(''); setFormData(prev => ({ ...prev, otp: '' })) }}
            >
              ← Change details
            </p>
          </motion.div>
        )}

        {/* Submit Button */}
        <motion.div variants={itemVariants} className="pt-2">
          <Button type="submit" className="w-full" disabled={isLoading} size="lg">
            {isLoading
              ? (otpSent ? 'Verifying OTP...' : 'Creating Account...')
              : (otpSent ? 'Verify OTP & Complete Registration' : 'Submit & Send OTP')}
          </Button>
        </motion.div>

      </motion.div>
    </form>
  )
}
