'use client'

import { useState, useRef, useEffect } from 'react'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

interface OTPInputProps {
  value: string
  onChange: (value: string) => void
  length?: number
  disabled?: boolean
  optional?: boolean
}

export function OTPInput({ value, onChange, length = 6, disabled = false, optional = false }: OTPInputProps) {
  const [otp, setOtp] = useState<string[]>(value.split('').slice(0, length))
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => {
    setOtp(value.split('').slice(0, length))
  }, [value, length])

  const handleChange = (index: number, val: string) => {
    const numericVal = val.replace(/\D/g, '')
    if (numericVal.length > 1) {
      // Handle paste
      const pastedOtp = numericVal.slice(0, length)
      const otpArray = pastedOtp.split('')
      setOtp(otpArray)
      onChange(otpArray.join(''))
      return
    }

    const newOtp = [...otp]
    newOtp[index] = numericVal

    setOtp(newOtp)
    onChange(newOtp.join(''))

    // Auto focus next input
    if (numericVal && index < length - 1) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      const newOtp = [...otp]
      if (!otp[index] && index > 0) {
        inputRefs.current[index - 1]?.focus()
      } else {
        newOtp[index] = ''
        setOtp(newOtp)
        onChange(newOtp.join(''))
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus()
    } else if (e.key === 'ArrowRight' && index < length - 1) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex gap-2 justify-center">
        {Array.from({ length }).map((_, index) => (
          <Input
            key={index}
            ref={(el) => {
              inputRefs.current[index] = el
            }}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={otp[index] || ''}
            onChange={(e) => handleChange(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            disabled={disabled}
            className={cn(
              'w-12 h-12 text-center text-lg font-semibold rounded-lg border-2',
              'focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent',
              disabled && 'opacity-50 cursor-not-allowed'
            )}
            placeholder="-"
          />
        ))}
      </div>
      {optional && (
        <p className="text-xs text-muted-foreground text-center">
          OTP verification optional (demo mode)
        </p>
      )}
    </div>
  )
}
