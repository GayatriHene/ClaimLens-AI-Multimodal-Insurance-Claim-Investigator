export type InsuranceCompany =
  | 'Royal Sundaram'
  | 'Tata AIG'
  | 'ICICI Lombard'
  | 'HDFC ERGO'
  | 'Bajaj Allianz'

export interface CustomerProfile {
  role: 'customer'
  fullName: string
  dob: string
  address: string
  email: string
  phone: string
  insuranceCompany: InsuranceCompany
  policyNumber: string
}

export interface InvestigatorProfile {
  role: 'investigator'
  fullName: string
  email: string
  investigatorId: string
  company: InsuranceCompany
  phone: string
}

export type UserProfile = CustomerProfile | InvestigatorProfile

export interface AuthSession {
  isAuthenticated: boolean
  role: 'customer' | 'investigator' | null
  profile: UserProfile | null
}

export const INSURANCE_COMPANIES: InsuranceCompany[] = [
  'Royal Sundaram',
  'Tata AIG',
  'ICICI Lombard',
  'HDFC ERGO',
  'Bajaj Allianz',
]

// Auth Form Data Types
export interface CustomerRegistrationData {
  fullName: string
  dateOfBirth: string
  address: string
  email: string
  phoneNumber: string
  insuranceCompany: InsuranceCompany
  policyNumber: string
  otp?: string
}

export interface CustomerLoginData {
  fullName: string
  phoneNumber: string
  otp?: string
}

export interface InvestigatorRegistrationData {
  fullName: string
  email: string
  investigatorId: string
  companyName: InsuranceCompany
  phoneNumber: string
  otp?: string
}

export interface InvestigatorLoginData {
  investigatorId: string
  phoneNumber: string
  otp?: string
}
