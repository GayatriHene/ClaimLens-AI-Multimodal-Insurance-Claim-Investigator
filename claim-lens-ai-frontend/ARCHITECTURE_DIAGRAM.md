# ClaimLens AI - Authentication Architecture Diagram

## System Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                     ClaimLens AI Frontend                        │
│                    (Next.js 14 App Router)                      │
└─────────────────────────────────────────────────────────────────┘
                              │
                    ┌─────────┴─────────┐
                    │                   │
            ┌───────▼────────┐  ┌──────▼──────────┐
            │   Landing Page  │  │  Auth Provider  │
            │       (/)       │  │ (Context Store) │
            └───────┬────────┘  └──────┬──────────┘
                    │                  │
        ┌───────────┼──────────┐       │
        │           │          │       │
   Start as      Start as   Sign In    │
   Customer    Investigator  Button    │
        │           │          │       │
        └─────┬─────┴───┬──────┘       │
              │         │              │
        ┌─────▼──┐  ┌──▼────────┐     │
        │/auth/  │  │/auth/     │     │
        │customer │  │investigator    │
        └─────┬──┘  │           │     │
              │     └──┬────────┘     │
              │        │              │
              │     ┌──▼──────────────────────┐
              │     │  Auth Pages (Tabbed)    │
              │     │                        │
              │     │ ┌────────────────────┐ │
              │     │ │ Tab 1: Register    │ │
              │     │ └────────────────────┘ │
              │     │ ┌────────────────────┐ │
              │     │ │ Tab 2: Login       │ │
              │     │ └────────────────────┘ │
              │     └──┬───────────────────┬─┘
              │        │                   │
              └────────┼───────┬───────────┘
                       │       │
                  ┌────▼──┬────▼─────┐
                  │       │          │
            Form Submits  Form Validates
                  │       │          │
                  └───┬───┴────┬─────┘
                      │        │
                  API Call  Validation
                  (1s delay) Results
                      │        │
                  ┌───▼────┬───▼────┐
                  │         │        │
            Success    Error
                  │         │        │
        ┌─────────▼──┐  ┌──▼────────┘
        │ localStorage│  │
        │   Session  │  │ Error Alert
        │            │  │ (Inline)
        └─────┬──────┘  │
              │         │
        ┌─────▼──────────┴─────┐
        │  Toast Notification  │
        │    Success/Error     │
        └─────┬────────────────┘
              │
         ┌────▼────────┐
         │  Redirect   │
         │ to Dashboard│
         └─────┬───────┘
               │
        ┌──────▼────────────────┐
        │  Protected Dashboards │
        │                       │
        │ /app/customer/        │
        │ /app/investigator/    │
        │                       │
        │  AuthGuard checks:    │
        │  - Auth Session       │
        │  - Role Match         │
        │  - Redirect if fail   │
        └──────────────────────┘
```

---

## Component Hierarchy

```
AuthLayout (Wrapper Component)
├── Logo & Branding
├── Motion Animation Container
│   ├── Title
│   ├── Description
│   │
│   └── Card (Form Container)
│       └── Tabs Component
│           │
│           ├── Tab 1: Registration Form
│           │   ├── Full Name Input
│           │   ├── DOB Date Picker
│           │   ├── Address Textarea
│           │   ├── Email Input
│           │   ├── Phone Input
│           │   ├── Insurance Company Select
│           │   ├── Policy/ID Input
│           │   ├── OTP Input
│           │   └── Submit Button
│           │
│           └── Tab 2: Login Form
│               ├── Minimal Fields
│               ├── Phone Input
│               ├── OTP Input (optional)
│               └── Submit Button
```

---

## Data Flow Diagram

```
┌──────────────────────────────────────────────────────────────┐
│                    USER ACTION                               │
│        Click "Start as Customer" on Landing Page             │
└──────────────────────┬───────────────────────────────────────┘
                       │
                       ▼
        ┌──────────────────────────────┐
        │  Router Redirect             │
        │  → /auth/customer            │
        └──────────────┬───────────────┘
                       │
                       ▼
        ┌──────────────────────────────┐
        │  Auth Context Provider       │
        │  (Check existing session)    │
        └──────────────┬───────────────┘
                       │
                       ▼
        ┌──────────────────────────────┐
        │  Customer Auth Page Loads    │
        │  (Tabs: Register | Login)    │
        └──────────────┬───────────────┘
                       │
                       ▼
        ┌──────────────────────────────┐
        │  User Fills Registration Form│
        │  - Full Name                 │
        │  - DOB                       │
        │  - Address                   │
        │  - Email                     │
        │  - Phone                     │
        │  - Insurance Company         │
        │  - Policy Number             │
        │  - OTP (optional)            │
        └──────────────┬───────────────┘
                       │
                       ▼
        ┌──────────────────────────────┐
        │  Form Validation Runs        │
        │  - validateEmail()           │
        │  - validatePhoneNumber()     │
        │  - validateDateOfBirth()     │
        │  - Check required fields     │
        └──────────────┬───────────────┘
                       │
        ┌──────────────┴──────────────┐
        │                             │
        ▼                             ▼
    VALID                         INVALID
    │                             │
    │                             ▼
    │                   ┌─────────────────┐
    │                   │ Show Error Alert │
    │                   │ - Field border   │
    │                   │ - Error message  │
    │                   └─────────────────┘
    │
    ▼
┌────────────────────────────┐
│  Disable form inputs       │
│  Show "Creating..." state  │
└────────────────┬───────────┘
                 │
                 ▼
┌────────────────────────────────────┐
│  Mock API Call                     │
│  authUtils.saveCustomerProfile()   │
│  (1 second delay simulation)       │
└────────────────┬───────────────────┘
                 │
                 ▼
┌────────────────────────────────────┐
│  Save to localStorage              │
│  {                                 │
│    claimlens_auth_session: {       │
│      isAuthenticated: true,        │
│      role: "customer",             │
│      profile: { /* data */ }       │
│    }                               │
│  }                                 │
└────────────────┬───────────────────┘
                 │
                 ▼
┌────────────────────────────────────┐
│  Show Success Toast                │
│  "Account created successfully"    │
└────────────────┬───────────────────┘
                 │
                 ▼
┌────────────────────────────────────┐
│  Router Redirect                   │
│  → /app/customer/dashboard         │
└────────────────┬───────────────────┘
                 │
                 ▼
┌────────────────────────────────────┐
│  Dashboard Page Loads              │
│  - AuthGuard checks role           │
│  - Verifies session exists         │
│  - Renders protected content       │
└────────────────────────────────────┘
```

---

## Authentication State Machine

```
                  ┌─────────────┐
                  │ LOADING     │
                  │ (Initial)   │
                  └──────┬──────┘
                         │
            ┌────────────┴────────────┐
            │                         │
            ▼                         ▼
    ┌────────────────┐        ┌─────────────┐
    │ UNAUTHENTICATED│        │AUTHENTICATED│
    │                │        │             │
    │localStorage is │        │session found│
    │empty or invalid│        │in localStorage
    └────────┬───────┘        └──────┬──────┘
             │                       │
        ┌────▼────┐           ┌──────▼──────┐
        │          │           │             │
    Redirect    Login/      Dashboard  Access
    to Auth    Register      Access    Granted
        │          │           │             │
        └─────┬────┘           └──────┬──────┘
              │                       │
         Form Fills                 User
         & Validates             Navigates
              │                       │
              ▼                       ▼
         Success? ────────────► Logout/
              │          Yes    Expire
              │                    │
              No                   ▼
              │              ┌──────────┐
              │              │Clear     │
              └─►Error       │Session  │
                 Alert       │(localStorage)
                             └────┬─────┘
                                  │
                                  ▼
                          ┌──────────────┐
                          │UNAUTHENTICATED│
                          │ (Back to Auth)│
                          └──────────────┘
```

---

## Form Validation Flow

```
Form Input
    │
    ▼
┌─────────────────────────────────┐
│ Real-time Input Change Handler  │
│ - updateFormData()              │
│ - clearRelatedError()           │
└─────────────────┬───────────────┘
                  │
                  ▼
        ┌─────────────────┐
        │ User continues? │
        └────────┬────────┘
                 │
          ┌──────┴──────┐
          │             │
         YES            NO
          │              │
          ▼              │
    Keep typing    ┌─────▼──────┐
          │        │ Form Submit│
          │        │ (Validate) │
          │        └────┬──────┘
          │             │
          └─────┬───────┘
                │
                ▼
    ┌───────────────────────────────┐
    │ Validation Function           │
    │ - validateForm()              │
    │ - Check all fields            │
    │ - Run format validators       │
    │ - Check business rules        │
    └────────────┬──────────────────┘
                 │
         ┌───────┴────────┐
         │                │
         ▼                ▼
    VALID            INVALID
    │                 │
    └─┬───┬───┬───┐  │
      │   │   │   │  │
      │   │   │   │  ▼
      │   │   │   │ ┌──────────────┐
      │   │   │   │ │ errors = {} │
      │   │   │   │ └───────┬──────┘
      │   │   │   │         │
      │   │   │   │         ▼
      │   │   │   │ ┌──────────────┐
      │   │   │   │ │ setErrors()  │
      │   │   │   │ └───────┬──────┘
      │   │   │   │         │
      │   │   │   │         ▼
      │   │   │   │ ┌────────────────┐
      │   │   │   │ │ Display Alerts │
      │   │   │   │ │ (Inline)       │
      │   │   │   │ └────────────────┘
      │   │   │   │
      └─┬─┴─┬─┴─┬─┘
        │   │   │
        ▼   ▼   ▼
    ┌─────────────────┐
    │ Show Toast:     │
    │ Validation Error│
    └─────────────────┘

    If VALID:
    │
    ▼
    ┌──────────────────────┐
    │ API Call (simulated) │
    │ - setIsLoading(true) │
    │ - await delay(1000)  │
    │ - Save to storage    │
    └────────┬─────────────┘
             │
             ▼
    ┌──────────────────────┐
    │ Show Success Toast   │
    │ "Account created!"   │
    └────────┬─────────────┘
             │
             ▼
    ┌──────────────────────┐
    │ Redirect to Dashboard│
    │ → /app/dashboard    │
    └──────────────────────┘
```

---

## Component Communication

```
Auth Page
  │
  ├─► AuthLayout (Wrapper)
  │   └─► Provides branding & animations
  │
  ├─► Tabs Component
  │   │
  │   ├─► Tab 1: RegistrationForm
  │   │   │
  │   │   ├─► Input Components
  │   │   ├─► Insurance Select
  │   │   │   └─► useToast() hook
  │   │   │
  │   │   ├─► OTPInput
  │   │   │   └─► Handles 6-digit input
  │   │   │
  │   │   └─► Submit Handler
  │   │       ├─► validateForm()
  │   │       ├─► authUtils.save*Profile()
  │   │       └─► router.push()
  │   │
  │   └─► Tab 2: LoginForm
  │       └─► Similar structure
  │
  └─► Animations (Framer Motion)
      └─► Fade, slide, stagger effects
```

---

## Session Persistence Flow

```
App Start
  │
  ▼
┌────────────────────────────┐
│ AuthProvider mounted       │
│ useEffect runs             │
└────────┬───────────────────┘
         │
         ▼
┌────────────────────────────────────┐
│ authUtils.getAuthSession()         │
│ Check localStorage                 │
│ claimlens_auth_session            │
└────────┬───────────────────────────┘
         │
    ┌────┴─────┐
    │           │
    ▼           ▼
Found     Not Found
  │           │
  ▼           ▼
Valid      No Session
  │           │
  ▼           ▼
┌──────┐   ┌────────────┐
│Load  │   │Set Default:│
│      │   │auth: false │
│auth  │   │role: null  │
│data  │   │profile: null
└──┬───┘   └────────────┘
   │              │
   └──────┬───────┘
          │
          ▼
   ┌──────────────┐
   │Update Context│
   │setSession()  │
   │setLoading()  │
   └──────┬───────┘
          │
          ▼
   ┌──────────────┐
   │App renders   │
   │with auth info│
   └──────────────┘
   
On Navigation:
  │
  ▼
AuthGuard checks:
  │
  ├─► Is authenticated?
  ├─► Has correct role?
  └─► Redirect if fail
```

---

## Directory Structure

```
claim-lens-ai-frontend/
│
├── app/
│   ├── layout.tsx                    ← AuthProvider added here
│   ├── page.tsx                      ← Landing page (updated)
│   │
│   ├── auth/                         ← NEW AUTH ROUTES
│   │   ├── page.tsx                  ← Role selector
│   │   ├── customer/
│   │   │   └── page.tsx              ← Customer auth (tabs)
│   │   └── investigator/
│   │       └── page.tsx              ← Investigator auth (tabs)
│   │
│   └── app/
│       ├── customer/
│       │   └── dashboard/
│       │       └── page.tsx          ← Protected (updated with AuthGuard)
│       └── investigator/
│           └── dashboard/
│               └── page.tsx          ← Protected (updated with AuthGuard)
│
├── components/                       ← NEW AUTH COMPONENTS
│   ├── auth-layout.tsx               ← Layout wrapper
│   ├── otp-input.tsx                 ← OTP input UI
│   ├── insurance-company-select.tsx  ← Insurance dropdown
│   ├── customer-registration-form.tsx
│   ├── customer-login-form.tsx
│   ├── investigator-registration-form.tsx
│   ├── investigator-login-form.tsx
│   ├── auth-guard.tsx                ← Route protection (existing)
│   │
│   ├── ui/                           ← shadcn/ui components
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   ├── tabs.tsx
│   │   ├── card.tsx
│   │   ├── alert.tsx
│   │   └── ... (other UI components)
│   │
│   └── ... (other app components)
│
├── lib/
│   ├── auth-types.ts                 ← Auth type definitions (updated)
│   ├── auth-utils.ts                 ← Validation utilities (updated)
│   ├── auth-context.tsx              ← Auth state (existing)
│   ├── types.ts                      ← App types
│   └── ... (other utilities)
│
├── styles/
│   └── globals.css
│
├── public/
│
├── hooks/
│   ├── use-toast.ts
│   └── use-mobile.ts
│
├── AUTH_IMPLEMENTATION.md             ← Comprehensive guide (NEW)
├── QUICK_REFERENCE.md                 ← Quick start (NEW)
├── IMPLEMENTATION_SUMMARY.md           ← Summary (NEW)
│
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.mjs
└── ... (config files)
```

---

## Key Interactions

### 1. User Registration
```
User → Landing Page
     → Click "Start as Customer"
     → /auth/customer (Register tab active)
     → Fill form + validate
     → Submit
     → API simulation (1s)
     → Save to localStorage
     → Toast notification
     → Redirect to dashboard
```

### 2. User Login
```
User → Landing Page
     → Click "Sign In"
     → /auth (Role selector)
     → Click "Sign in as Customer"
     → /auth/customer (Login tab auto-selected)
     → Fill minimal form
     → Submit
     → Redirect to dashboard
```

### 3. Protected Route Access
```
User → Try to visit /app/customer/dashboard
     → AuthGuard checks session
     → No session found
     → Redirect to / (landing)
     → User must auth first
     → After auth → dashboard accessible
```

---

This architecture provides a robust, scalable, and user-friendly authentication system for ClaimLens AI!
