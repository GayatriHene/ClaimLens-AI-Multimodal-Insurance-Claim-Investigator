'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { OTPInput } from '@/components/otp-input'
import { InsuranceCompanySelect } from '@/components/insurance-company-select'
import { useToast } from '@/hooks/use-toast'
import { authUtils, validateEmail, validatePhoneNumber, validateDateOfBirth, generateMockUserId } from '@/lib/auth-utils'
import { type CustomerRegistrationData, type InsuranceCompany } from '@/lib/auth-types'
import { useAuthStore } from '@/lib/useAuthStore'
import { Calendar, Mail, Phone, FileText, AlertCircle } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'

interface CustomerRegistrationFormProps {
  onSuccess?: () => void
}

export function CustomerRegistrationForm({ onSuccess }: CustomerRegistrationFormProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [step, setStep] = useState<'registration' | 'otp'>('registration')
  const [isLoading, setIsLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formData, setFormData] = useState<CustomerRegistrationData>({
    fullName: '',
    dateOfBirth: '',
    address: '',
    email: '',
    phoneNumber: '',
    insuranceCompany: '' as InsuranceCompany,
    policyNumber: '',
    otp: '',
  })

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required'
    }

    if (!formData.dateOfBirth) {
      newErrors.dateOfBirth = 'Date of birth is required'
    } else if (!validateDateOfBirth(formData.dateOfBirth)) {
      newErrors.dateOfBirth = 'You must be at least 18 years old'
    }

    if (!formData.address.trim()) {
      newErrors.address = 'Address is required'
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required'
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Invalid email address'
    }

    if (!formData.phoneNumber) {
      newErrors.phoneNumber = 'Phone number is required'
    } else if (!validatePhoneNumber(formData.phoneNumber)) {
      newErrors.phoneNumber = 'Phone number must be 10 digits'
    }

    if (!formData.insuranceCompany) {
      newErrors.insuranceCompany = 'Insurance company is required'
    }

    if (!formData.policyNumber.trim()) {
      newErrors.policyNumber = 'Policy number is required'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // STEP 1: Registration & OTP Request
    if (step === 'registration') {
      if (!validateForm()) {
        toast({
          title: 'Validation Error',
          description: 'Please fill in all required fields correctly',
          variant: 'destructive',
        })
        return
      }

      setIsLoading(true)

      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || ''

        // Register customer
        const registerUrl = `${apiUrl}/api/auth/customer/register`
        console.log('[REGISTER] API URL:', apiUrl)
        console.log('[REGISTER] Full URL:', registerUrl)
        console.log('[REGISTER] Registering customer:', formData.email)
        const registerResponse = await fetch(registerUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            full_name: formData.fullName,
            email: formData.email,
            phone_number: formData.phoneNumber,
            date_of_birth: formData.dateOfBirth,
            address: formData.address,
          }),
        })

        if (!registerResponse.ok) {
          const error = await registerResponse.json()
          throw new Error(error.detail || 'Registration failed')
        }

        console.log('[REGISTER] Registration successful')

        // Request OTP
        const otpUrl = `${apiUrl}/api/auth/customer/request-otp`
        console.log('[REGISTER] OTP URL:', otpUrl)
        console.log('[REGISTER] Requesting OTP for:', formData.email)
        const otpResponse = await fetch(otpUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email_or_phone: formData.email,
          }),
        })

        if (!otpResponse.ok) {
          const error = await otpResponse.json()
          throw new Error(error.detail || 'Failed to request OTP')
        }

        console.log('[REGISTER] OTP requested successfully')

        // Move to OTP step
        setStep('otp')
        toast({
          title: 'OTP Sent!',
          description: `Check your email at ${formData.email} for the OTP code`,
        })
      } catch (error: any) {
        console.error('[REGISTER] Error:', error)
        toast({
          title: 'Error',
          description: error.message || 'Registration failed',
          variant: 'destructive',
        })
      } finally {
        setIsLoading(false)
      }
    }
    // STEP 2: OTP Verification
    else if (step === 'otp') {
      if (!formData.otp) {
        toast({
          title: 'Validation Error',
          description: 'Please enter the OTP you received',
          variant: 'destructive',
        })
        return
      }

      setIsLoading(true)

      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || ''

        console.log('[REGISTER] Verifying OTP:', formData.otp)
        const tokenResponse = await fetch(`${apiUrl}/api/auth/customer/verify-otp`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email_or_phone: formData.email,
            otp: formData.otp,
            user_type: 'customer',
          }),
        })

        if (!tokenResponse.ok) {
          const error = await tokenResponse.json()
          throw new Error(error.detail || 'Invalid OTP')
        }

        const tokenData = await tokenResponse.json()
        const accessToken = tokenData.access_token

        // Save token
        localStorage.setItem('access_token', accessToken)

        // Save to Zustand store
        const setUser = useAuthStore.getState().setUser
        setUser({
          role: 'customer',
          fullName: formData.fullName,
          email: formData.email,
          phoneNumber: formData.phoneNumber,
        })

        // Save profile
        const profile = {
          role: 'customer' as const,
          fullName: formData.fullName,
          dob: formData.dateOfBirth,
          address: formData.address,
          email: formData.email,
          phone: formData.phoneNumber,
          insuranceCompany: formData.insuranceCompany,
          policyNumber: formData.policyNumber,
        }

        authUtils.saveCustomerProfile(profile)

        toast({
          title: 'Success!',
          description: 'Your account has been created. Welcome to ClaimLens AI!',
        })

        setTimeout(() => {
          router.push('/app/customer/dashboard')
        }, 500)
      } catch (error: any) {
        console.error('[REGISTER] OTP Error:', error)
        toast({
          title: 'Error',
          description: error.message || 'OTP verification failed',
          variant: 'destructive',
        })
      } finally {
        setIsLoading(false)
      }
    }
  }

  const handleInputChange = (field: keyof CustomerRegistrationData, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: '',
      }))
    }
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0 },
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-4">
        {/* Show Registration Fields only in Registration Step */}
        {step === 'registration' && (
          <>
            {/* Full Name */}
            <motion.div variants={itemVariants} className="space-y-2">
              <Label htmlFor="fullName">Full Name *</Label>
              <Input
                id="fullName"
                placeholder="John Doe"
                value={formData.fullName}
                onChange={(e) => handleInputChange('fullName', e.target.value)}
                disabled={isLoading}
                className={errors.fullName ? 'border-destructive' : ''}
              />
              {errors.fullName && (
                <Alert variant="destructive" className="py-2 px-3">
                  <AlertCircle className="h-3 w-3" />
                  <AlertDescription className="text-xs">{errors.fullName}</AlertDescription>
                </Alert>
              )}
            </motion.div>

        {/* Date of Birth */}
        <motion.div variants={itemVariants} className="space-y-2">
          <Label htmlFor="dob">Date of Birth *</Label>
          <div className="relative">
            <Calendar className="absolute left-3 top-3 w-4 h-4 text-muted-foreground pointer-events-none" />
            <Input
              id="dob"
              type="date"
              value={formData.dateOfBirth}
              onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
              disabled={isLoading}
              className={`pl-9 ${errors.dateOfBirth ? 'border-destructive' : ''}`}
            />
          </div>
          {errors.dateOfBirth && (
            <Alert variant="destructive" className="py-2 px-3">
              <AlertCircle className="h-3 w-3" />
              <AlertDescription className="text-xs">{errors.dateOfBirth}</AlertDescription>
            </Alert>
          )}
        </motion.div>

        {/* Address */}
        <motion.div variants={itemVariants} className="space-y-2">
          <Label htmlFor="address">Address *</Label>
          <Textarea
            id="address"
            placeholder="123 Main St, City, State 12345"
            value={formData.address}
            onChange={(e) => handleInputChange('address', e.target.value)}
            disabled={isLoading}
            className={errors.address ? 'border-destructive' : ''}
            rows={3}
          />
          {errors.address && (
            <Alert variant="destructive" className="py-2 px-3">
              <AlertCircle className="h-3 w-3" />
              <AlertDescription className="text-xs">{errors.address}</AlertDescription>
            </Alert>
          )}
        </motion.div>

        {/* Email */}
        <motion.div variants={itemVariants} className="space-y-2">
          <Label htmlFor="email">Email ID *</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-3 w-4 h-4 text-muted-foreground pointer-events-none" />
            <Input
              id="email"
              type="email"
              placeholder="john@example.com"
              value={formData.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              disabled={isLoading}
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
              disabled={isLoading}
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

        {/* Insurance Company */}
        <motion.div variants={itemVariants} className="space-y-2">
          <Label>Insurance Company *</Label>
          <InsuranceCompanySelect
            value={formData.insuranceCompany}
            onChange={(value) => handleInputChange('insuranceCompany', value)}
            disabled={isLoading}
          />
          {errors.insuranceCompany && (
            <Alert variant="destructive" className="py-2 px-3">
              <AlertCircle className="h-3 w-3" />
              <AlertDescription className="text-xs">{errors.insuranceCompany}</AlertDescription>
            </Alert>
          )}
        </motion.div>

        {/* Policy Number */}
        <motion.div variants={itemVariants} className="space-y-2">
          <Label htmlFor="policy">Policy Number *</Label>
          <div className="relative">
            <FileText className="absolute left-3 top-3 w-4 h-4 text-muted-foreground pointer-events-none" />
            <Input
              id="policy"
              placeholder="POL-2024-12345"
              value={formData.policyNumber}
              onChange={(e) => handleInputChange('policyNumber', e.target.value)}
              disabled={isLoading}
              className={`pl-9 ${errors.policyNumber ? 'border-destructive' : ''}`}
            />
          </div>
          {errors.policyNumber && (
            <Alert variant="destructive" className="py-2 px-3">
              <AlertCircle className="h-3 w-3" />
              <AlertDescription className="text-xs">{errors.policyNumber}</AlertDescription>
            </Alert>
          )}
        </motion.div>
          </>
        )}        {/* OTP */}
        {step === 'otp' && (
          <motion.div variants={itemVariants} className="space-y-2">
            <Label htmlFor="otp">Enter OTP *</Label>
            <p className="text-sm text-muted-foreground mb-2">
              A 6-digit OTP has been sent to {formData.email}
            </p>
            <OTPInput
              value={formData.otp || ''}
              onChange={(value) => handleInputChange('otp', value)}
              disabled={isLoading}
            />
          </motion.div>
        )}

        {/* Submit Button */}
        <motion.div variants={itemVariants} className="pt-2">
          <Button type="submit" className="w-full" disabled={isLoading} size="lg">
            {step === 'registration' 
              ? (isLoading ? 'Creating Account...' : 'Submit & Send OTP')
              : (isLoading ? 'Verifying OTP...' : 'Verify OTP & Complete Registration')
            }
          </Button>
        </motion.div>

        {/* Back Button for OTP Step */}
        {step === 'otp' && (
          <motion.div variants={itemVariants}>
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => setStep('registration')}
              disabled={isLoading}
            >
              Back
            </Button>
          </motion.div>
        )}
      </motion.div>
    </form>
  )
}
