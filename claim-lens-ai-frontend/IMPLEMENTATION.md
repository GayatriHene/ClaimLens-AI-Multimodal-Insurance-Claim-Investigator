# ClaimLens AI - Complete Implementation Guide

## Overview

ClaimLens AI is a premium enterprise SaaS platform for multimodal insurance claim investigation. This document outlines all implemented features, pages, and components.

---

## Architecture

### Tech Stack
- **Frontend**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: TailwindCSS v4 with custom design tokens
- **UI Components**: shadcn/ui
- **Icons**: lucide-react
- **Animations**: CSS-based (no external animation library)

### Design Tokens
- **Primary Color**: Deep blue (trust & security) - `oklch(0.35 0.15 260)`
- **Accent Color**: Teal (progress & action) - `oklch(0.52 0.18 180)`
- **Neutrals**: Professional grays and whites
- **Theme**: Light & dark mode support via CSS variables

---

## Core Features

### 1. Customer Portal

#### Dashboard (`/app/customer/dashboard`)
- **KPI Cards**: Active claims, pending reviews, approvals, total claimed
- **Claims Table**: Browse all claims with status filtering
- **Sidebar Navigation**: Dashboard, Claims, New Claim (with spacing)

#### Create New Claim (`/app/customer/claims/new`)
- **4-Step Claim Wizard**:
  - Step 1: Claim details (type, date, description, vehicle info, driver info)
  - Step 2: Accident location (map picker, landmark field)
  - Step 3: Evidence (photos ≥2, video, repair invoice, police report)
  - Step 4: Review & submit
- **Form Validation**: Real-time error handling with visual feedback
- **File Uploads**: Drag-and-drop interface with preview
- **Progress Tracking**: Visual step indicator with checkmarks

#### Claims List (`/app/customer/claims`)
- **Filterable Table**: Search by claim ID, filter by status
- **Status Badges**: Visual indicators for claim status
- **Quick Actions**: View claim details button

#### Claim Detail (`/app/customer/claims/[id]`)
- **2-Column Layout**:
  - Left: Claim summary & eligibility rules
  - Right: Evidence viewer with tabs (photos, documents)
- **Evidence Tabs**: Photos, documents, video with preview
- **Status Timeline**: Current claim processing stage
- **Decision Badges**: Approved/Rejected status with amounts

#### Post-Submission Processing (`/app/customer/claims/submitted/[claimId]`)
- **3-Column Layout**:
  - Left (span-2): Claim confirmation + processing timeline
  - Right (span-1): Claim history sidebar
- **Claim Confirmation Card**: Claim ID, submission time, estimated processing time
- **Processing Status Timeline**: 
  - Submitted ✅
  - Eligibility checks ⏳
  - Evidence processing ⏳
  - AI report generation ⏳
  - Investigator review ⏳
- **AI Job Status**: Job status, model name, job ID, retry capability
- **Sticky History Sidebar**: Customer's claim history with summary stats
- **Live Updates**: Real-time processing progress with animations

### 2. Investigator Portal

#### Investigation Dashboard (`/app/investigator/dashboard`)
- **KPI Cards**: Pending claims, high-risk cases, fraud detections, review times
- **Workload Schedule Card**: 
  - Daily workload summary
  - Capacity meter (green/amber/red)
  - Configure capacity & shift times
  - Auto-assignment toggles
- **Sidebar Navigation**: Dashboard, Claims Queue, History, Customers (with spacing)

#### Claims Queue (`/app/investigator/claims`)
- **Advanced Filtering**: By status, risk level, eligibility
- **Claims Table**: Claim ID, customer, status, risk, date
- **Quick Actions**: Open claim for investigation

#### Review History (`/app/investigator/history`)
- **Performance KPIs**:
  - Total reviewed
  - Approved
  - Rejected
  - Fraud flagged
  - Average review time
- **Reviewed Claims Table**:
  - Columns: Claim ID, Customer, Decision, Fraud Flag, Date, Evidence count
  - Filters: Decision type, fraud status, date range
  - Sorting: All columns

#### Customers Directory (`/app/investigator/customers`)
- **Customer Directory Table**:
  - Customer name/ID
  - Total claims
  - Approved/Rejected/Fraud flagged counts
  - Last claim date
  - "Open history" button
- **Filters**: Search customer, fraud flagged status
- **Sorting**: By name, claim count, approval rate

#### Customer Case File (`/app/investigator/customers/[customerId]`)
- **3-Section Layout**:
  - Section 1: Customer profile summary card (sticky)
  - Section 2: Tabbed claim history (All/Approved/Rejected/Fraud)
  - Section 3: Case file drawer (on claim selection)

#### Customer Profile Summary (`/app/investigator/customers/[customerId]`)
- **Overview Card**: Customer ID, policy status badge
- **Statistics**: Approval rate, fraud flags, risk assessment
- **Latest Claim**: Type and date
- **Location**: Address and landmark from last claim

#### Customer Claim Tabs
- **Tab Views**:
  - All Claims: Complete claim history
  - Approved: Only approved claims
  - Rejected: Only rejected claims
  - Fraud Flagged: High-risk claims
- **Claim Rows**: Claim ID, type, incident date, status badge, decision badge, risk level, "Open" button
- **Empty States**: Clear messaging when no claims exist

#### Case File Drawer (Modal)
- **Evidence Viewer Tabs**:
  - Photos: Gallery view of all damage photos
  - Video: Video player for incident videos
  - Invoice: PDF/image viewer for repair estimates
- **AI Report Panel**:
  - Summary: AI analysis text
  - Eligibility results: Passed/failed rules
  - Flags: Suspicious patterns detected
  - Similarity comparison: Duplicate/similar claims
- **Investigator Actions History**:
  - Approved/rejected decision with timestamp
  - Fraud flag reason
  - Internal notes
- **Evidence Attached**:
  - Screenshots from analysis
  - Extracted keyframes
  - Attachments list
- **Download Report**: PDF download button (UI placeholder)

---

## Reusable Components

### Status & Badge Components
- `ClaimStatusBadge`: Visual status indicator (processing, approved, rejected, review)
- `RiskBadge`: Risk level indicator (low, medium, high)
- `EligibilityBadge`: Rule check results (passed, failed)
- `AIJobStatusBadge`: Job status indicator (queued, running, completed, failed)
- `FraudBadge`: Fraud detection indicator
- `DecisionBadge`: Investigator decision (approved, rejected)

### Dashboard Components
- `KPICard`: Key performance indicator with trend
- `WorkloadScheduleCard`: Workload management interface
- `SkeletonLoader`: Loading placeholder for cards, tables, lists

### Form & Wizard Components
- `ClaimWizard`: 4-step claim submission wizard
- `ClaimProcessingStepper`: Timeline showing processing status
- `MapPickerModal`: Location selection interface

### Table & List Components
- `ClaimsTable`: Claims listing with filters
- `InvestigatorHistoryTable`: Performance dashboard table
- `CustomerDirectoryTable`: Customer listing for investigators
- `CustomerClaimTabs`: Tabbed claim history view

### Card Components
- `CustomerClaimHistoryCard`: Sticky sidebar with claim summary
- `CustomerProfileSummaryCard`: Customer overview card
- `CaseFileDrawer`: Modal for viewing complete case details

### Layout Components
- `AppLayout`: Main application wrapper with sidebar navigation
- Responsive grid system: 1 column (mobile), 3 columns (desktop)

---

## Page Structure

```
/app
├── customer/
│   ├── dashboard/                    # Customer home
│   │   └── page.tsx
│   └── claims/
│       ├── page.tsx                  # All claims list
│       ├── new/
│       │   └── page.tsx              # Create new claim
│       ├── [id]/
│       │   └── page.tsx              # Claim detail
│       └── submitted/
│           └── [claimId]/
│               └── page.tsx          # Post-submission processing
│
├── investigator/
│   ├── dashboard/                    # Investigator home
│   │   └── page.tsx
│   ├── claims/
│   │   ├── page.tsx                  # Claims queue
│   │   └── [id]/
│   │       └── page.tsx              # Claim investigation view
│   ├── history/
│   │   └── page.tsx                  # Performance & review history
│   ├── customers/
│   │   ├── page.tsx                  # Customer directory
│   │   └── [customerId]/
│       └── page.tsx              # Customer case file
│
└── page.tsx                          # Home/role selector
```

---

## Data Separation & Multi-Tenancy

### Customer Data Isolation
- Each customer only sees their own claims
- Filter claims by `customerId` before display
- No cross-customer data leakage

### Investigator Scope
- Investigators can view all customers' claims
- Per-investigator history filtering
- No access to other investigators' annotations (unless shared)

### Mock Data Layer
All data is sourced from `/lib/mock-data.ts`:
- `mockCurrentUser`: Logged-in customer
- `mockInvestigator`: Logged-in investigator
- `mockClaims`: All customer claims
- `mockInvestigatorQueue`: Claims assigned to investigator
- Mock data includes realistic dates, amounts, statuses

---

## Animations & UX

### CSS Animations
Defined in `/app/globals.css`:
- `fadeIn`: Opacity transition (0.3s)
- `slideUp`: Slide from bottom with fade (0.3s)
- `slideDown`: Slide from top with fade (0.3s)
- `scaleIn`: Scale from 95% with fade (0.3s)
- `shimmer`: Skeleton loading animation (2s loop)

### Applied Animations
- Page load: `animate-fade-in`
- Component entry: `animate-slide-up`
- Hover states: `hover:bg-muted/50`
- Transitions: `transition-colors`, `transition-all`
- Status updates: `animate-spin` for processing

### Loading States
- `SkeletonLoader`: Card, table, and list skeletons
- Shimmer effect on placeholder content
- Progressive content reveal

---

## Form Validation

### Customer Claim Wizard
- Real-time validation on each step
- Error messages displayed inline
- Submit button disabled until valid
- Character count for descriptions
- File size validation for uploads
- Required field indicators (*)

### Investigator Actions
- Decision confirmation
- Note character limits
- Fraud flag reason required

---

## Navigation & Sidebar

### Sidebar Items
Each role has dedicated navigation:
- Dashboard: Home view
- Claims: Main action area
- History/Customers: Analysis & management
- **Spacing**: `spacing: true` property adds gap between sections

### Active States
- Current page highlighted with primary color
- Hover states for accessibility
- Icon + label on desktop, icon only on mobile

### Badge System
- Claims Queue shows pending count
- Red alert for high-risk claims
- Unread notifications (future implementation)

---

## Responsive Design

### Mobile (< 768px)
- Single column layout
- Stack cards vertically
- Hamburger sidebar toggle
- Full-width tables with horizontal scroll
- Touch-optimized buttons

### Tablet (768px - 1024px)
- 2-column layout where applicable
- Optimized grid spacing
- Readable tables

### Desktop (> 1024px)
- Full 3-column layouts
- Sticky sidebars
- Optimal information density

---

## Color Scheme & Theming

### Light Mode
- Background: Near-white (`oklch(0.98 0.001 0)`)
- Foreground: Dark blue (`oklch(0.15 0.01 260)`)
- Primary: Deep blue
- Accent: Teal
- Muted: Soft gray

### Dark Mode
- Background: Near-black (`oklch(0.12 0.01 260)`)
- Foreground: Near-white (`oklch(0.95 0.01 0)`)
- Primary: Light blue
- Accent: Bright teal
- Muted: Dark gray

---

## Future Enhancements

- [ ] Real API integration
- [ ] Database persistence (PostgreSQL with Supabase)
- [ ] Authentication system (Auth.js)
- [ ] Real PDF report generation
- [ ] Email notifications
- [ ] Advanced fraud detection algorithms
- [ ] Document OCR for evidence
- [ ] Video processing & keyframe extraction
- [ ] Bulk operations for investigators
- [ ] Analytics dashboard
- [ ] Audit logging
- [ ] Role-based access control (RBAC)

---

## Getting Started

### Installation
```bash
npm install
# or
yarn install
```

### Development
```bash
npm run dev
# or
yarn dev
```

### Preview
Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build
```bash
npm run build
npm run start
```

---

## Component Library Reference

All UI components are from `shadcn/ui`:
- Button, Card, Dialog, Tabs, Select, Input, Textarea
- Alert, Badge, Checkbox, RadioGroup
- Table, Popover, DropdownMenu

Icons are from `lucide-react`:
- FileText, Activity, Clock, CheckCircle, AlertCircle, etc.

---

## Type Safety

All components are fully typed with TypeScript:
- User interface: `User` (role: 'customer' | 'investigator')
- Claim interface: `Claim` (status, riskLevel, evidence, etc.)
- Processing steps: `ProcessingStep` interface
- Mock data types: Fully typed interfaces

---

## Performance Optimizations

- CSS-based animations (no JS overhead)
- Component lazy loading where applicable
- Memoized components to prevent re-renders
- Efficient filtering & sorting
- Image optimization (external URLs)
- Responsive images for all screen sizes

---

## Accessibility

- Semantic HTML elements
- ARIA labels for interactive elements
- Keyboard navigation support
- Color contrast ratios meet WCAG AA standards
- Screen reader friendly status badges
- Focus indicators on all interactive elements

---

## Security Considerations

- No sensitive data hardcoded
- All mock data clearly labeled as mock
- XSS protection through React sanitization
- CSRF token ready (backend implementation)
- Secure session management (future backend)
- Rate limiting (future backend)

---

## Support & Troubleshooting

### Animation CSS Error
If you see "Missing closing } at @utility slide-in-from-top-*":
- This is fixed in the latest globals.css
- Ensure all keyframes are defined in @layer base

### Components Not Rendering
- Check that shadcn/ui is installed
- Verify TypeScript types are correct
- Ensure mock data is imported

### Styling Issues
- Check Tailwind CSS v4 syntax
- Verify design tokens in globals.css
- Clear Next.js cache: `rm -rf .next`

---

## File Structure Summary

```
├── app/                          # Next.js app directory
│   ├── app/                      # Role-based routes
│   ├── globals.css               # Global styles & animations
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Home page
├── components/                   # Reusable React components
│   ├── ui/                       # shadcn/ui components
│   ├── app-layout.tsx            # Main app wrapper
│   ├── claim-wizard.tsx          # Wizard component
│   └── ...                       # Other components
├── lib/                          # Utilities & types
│   ├── types.ts                  # TypeScript interfaces
│   ├── mock-data.ts              # Mock database
│   └── utils-claim.ts            # Helper functions
└── public/                       # Static assets
```

---

**Version**: 1.0.0  
**Last Updated**: January 2026  
**Status**: Complete Implementation
