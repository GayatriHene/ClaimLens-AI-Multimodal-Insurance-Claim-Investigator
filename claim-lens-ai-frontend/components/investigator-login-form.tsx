'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { OTPInput } from '@/components/otp-input'
import { useToast } from '@/hooks/use-toast'
import { authUtils, validatePhoneNumber } from '@/lib/auth-utils'
import { type InvestigatorLoginData } from '@/lib/auth-types'
import { useAuthStore } from '@/lib/useAuthStore'
import { Badge, Phone, AlertCircle, Mail, CheckCircle } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'

interface InvestigatorLoginFormProps {
  onSuccess?: () => void
}

export function InvestigatorLoginForm({ onSuccess }: InvestigatorLoginFormProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [otpSent, setOtpSent] = useState(false)
  const [devOtp, setDevOtp] = useState('')
  const [email, setEmail] = useState('')
  const [formData, setFormData] = useState<InvestigatorLoginData>({
    investigatorId: '',
    phoneNumber: '',
    otp: '',
  })

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || ''
  const identifier = email || formData.phoneNumber

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}
    if (!formData.investigatorId.trim()) {
      newErrors.investigatorId = 'Investigator ID is required'
    }
    if (!formData.phoneNumber && !email) {
      newErrors.phoneNumber = 'Phone number or email is required'
    } else if (formData.phoneNumber && !validatePhoneNumber(formData.phoneNumber)) {
      newErrors.phoneNumber = 'Phone number must be 10 digits'
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // STEP 1: Request OTP
  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateForm()) return
    setIsLoading(true)
    try {
      console.log('[INV-LOGIN] Requesting OTP for:', identifier)
      const res = await fetch(`${apiUrl}/api/auth/investigator/request-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email_or_phone: identifier }),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.detail || 'Failed to request OTP')
      }
      const data = await res.json()
      console.log('[INV-LOGIN] OTP response:', data)

      if (data.otp) {
        setDevOtp(String(data.otp))
        setFormData(prev => ({ ...prev, otp: String(data.otp) }))
        toast({
          title: '🛠 Dev Mode: OTP received',
          description: `Your OTP is: ${data.otp} (pre-filled below)`,
        })
      } else {
        toast({ title: 'OTP Sent', description: 'Check your email/SMS for the OTP.' })
      }
      setOtpSent(true)
    } catch (error: any) {
      console.error('[INV-LOGIN] Error requesting OTP:', error)
      toast({ title: 'Error', description: error.message, variant: 'destructive' })
    } finally {
      setIsLoading(false)
    }
  }

  // STEP 2: Verify OTP & login
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.otp || formData.otp.length < 6) {
      setErrors({ otp: 'Please enter the 6-digit OTP' })
      return
    }
    setIsLoading(true)
    try {
      console.log('[INV-LOGIN] Verifying OTP:', formData.otp)
      const tokenRes = await fetch(`${apiUrl}/api/auth/investigator/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email_or_phone: identifier,
          otp: formData.otp,
          user_type: 'investigator',
        }),
      })
      if (!tokenRes.ok) {
        const err = await tokenRes.json()
        throw new Error(err.detail || 'Failed to verify OTP')
      }
      const tokenData = await tokenRes.json()
      const accessToken = tokenData.access_token
      localStorage.setItem('access_token', accessToken)

      // Fetch investigator profile
      const profileRes = await fetch(`${apiUrl}/api/investigator/me`, {
        headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      })
      if (!profileRes.ok) throw new Error('Failed to fetch profile')
      const profileData = await profileRes.json()

      const setUser = useAuthStore.getState().setUser
      setUser({
        role: 'investigator',
        fullName: profileData.full_name || 'Investigator',
        investigatorId: formData.investigatorId || profileData.investigator_id,
        phoneNumber: profileData.phone_number || formData.phoneNumber,
        email: profileData.email || email,
      })

      authUtils.saveInvestigatorProfile({
        role: 'investigator' as const,
        fullName: profileData.full_name || 'Investigator',
        email: (profileData.email as string) || email || '',
        investigatorId: formData.investigatorId || profileData.investigator_id,
        company: (profileData.company_name as any) || 'Royal Sundaram',
        phone: (profileData.phone_number as string) || formData.phoneNumber,
      })

      toast({ title: 'Success!', description: 'Login successful. Welcome back!' })
      setTimeout(() => router.push('/app/investigator/dashboard'), 500)
    } catch (error: any) {
      console.error('[INV-LOGIN] Error:', error)
      toast({ title: 'Error', description: error.message || 'Login failed.', variant: 'destructive' })
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (field: keyof InvestigatorLoginData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }))
  }

  const containerVariants = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.1 } } }
  const itemVariants = { hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0 } }

  return (
    <form onSubmit={otpSent ? handleVerifyOtp : handleRequestOtp} className="space-y-4">
      <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-4">

        {/* Investigator ID */}
        <motion.div variants={itemVariants} className="space-y-2">
          <Label htmlFor="investigatorId">Investigator ID *</Label>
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

        {/* Phone Number */}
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

        {/* Email (Optional) */}
        <motion.div variants={itemVariants} className="space-y-2">
          <Label htmlFor="email">Email (Optional)</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-3 w-4 h-4 text-muted-foreground pointer-events-none" />
            <Input
              id="email"
              type="email"
              placeholder="investigator@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading || otpSent}
              className="pl-9"
            />
          </div>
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
              ← Change credentials
            </p>
          </motion.div>
        )}

        {/* Submit Button */}
        <motion.div variants={itemVariants} className="pt-2">
          <Button type="submit" className="w-full" disabled={isLoading} size="lg">
            {isLoading
              ? (otpSent ? 'Verifying...' : 'Sending OTP...')
              : (otpSent ? 'Verify & Login' : 'Send OTP')}
          </Button>
        </motion.div>

      </motion.div>
    </form>
  )
}
