# Landvest Co-Ownership Platform - Complete Documentation

## Table of Contents

1. [Project Overview](#project-overview)
2. [Architecture & Tech Stack](#architecture--tech-stack)
3. [Project Structure](#project-structure)
4. [Core Features](#core-features)
5. [User Flows](#user-flows)
6. [Component Documentation](#component-documentation)
7. [State Management](#state-management)
8. [Data Layer & Supabase Integration](#data-layer--supabase-integration)
9. [PDF Generation](#pdf-generation)
10. [Styling & Design System](#styling--design-system)
11. [Configuration Files](#configuration-files)
12. [Development Setup](#development-setup)
13. [Deployment](#deployment)

---

## Project Overview

**Landvest** is a Next.js 16 (App Router) web application for property co-ownership investment in Nigeria. The platform enables clients to:

- Create legally binding co-ownership agreements through a 4-step guided wizard
- Calculate real-time ROI, down payments, and monthly installments
- Provide digital signatures (client, guardian for minors, realtor, admin)
- Generate professional PDF agreements and payment schedules
- Admin dashboard for verification, 24-hour alerts, and ROI overrides

### Key Value Proposition

> "Build wealth through verified real estate co-ownership. Invest from ₦1M with flexible payment plans and transparent ROI tracking."

---

## Architecture & Tech Stack

### Framework
- **Next.js 16.4.6** (App Router with Turbopack)
- **React 19.3.0** with Server Components and Client Components
- **TypeScript 5** (strict mode enabled)

### State Management
- **Zustand 5.1.0** with `persist` middleware for client-side wizard state

### Database & Backend
- **Supabase** (PostgreSQL) via `@supabase/supabase-js` v2
- Client-side only (no API routes in current implementation)

### UI & Animation
- **Tailwind CSS 4.3.3** with custom design system
- **Framer Motion 14.14.0** for page transitions and micro-animations
- **Lucide React 1.77.0** for icons (SVG inline used instead in most places)

### PDF Generation
- **jsPDF 4.2.1** for client-side PDF generation
- **file-saver 2.0.5** for browser downloads

### Signature Capture
- **react-signature-canvas 1.1.0-alpha.2** (with custom wrapper)

### Forms & Validation
- Native HTML5 validation with custom error handling
- TypeScript interfaces for type safety

### Fonts
- **Inter** (body text) via `next/font/google`
- **Playfair Display** (display/headings) via `next/font/google`

---

## Project Structure

```
landvest-demo/
├── public/                      # Static assets
│   ├── globe.svg
│   ├── next.svg
│   ├── vercel.svg
│   └── window.svg
├── src/
│   ├── app/                     # Next.js App Router pages
│   │   ├── admin/               # Admin dashboard
│   │   │   └── page.tsx         # AdminPage component
│   │   ├── agreement/[id]/      # Dynamic agreement preview
│   │   │   └── page.tsx         # AgreementPage component
│   │   ├── subscribe/           # 4-step wizard
│   │   │   └── page.tsx         # SubscribePage component
│   │   ├── globals.css          # Global styles & design tokens
│   │   ├── layout.tsx           # Root layout with metadata
│   │   └── page.tsx             # Landing page
│   ├── components/
│   │   ├── wizard/              # Wizard step components
│   │   │   ├── Step1Client.tsx  # Client info + guardian
│   │   │   ├── Step2Realtor.tsx # Realtor details
│   │   │   ├── Step3ROIPlan.tsx # Property, ROI, payment plan
│   │   │   ├── Step4ReviewSign.tsx # Review, signatures, submit
│   │   │   └── index.ts         # Barrel export
│   │   ├── AgreementTemplate.tsx # Reusable agreement renderer
│   │   └── SignaturePad.tsx     # Canvas-based signature capture
│   ├── lib/
│   │   ├── supabase.ts          # Supabase client + types
│   │   └── pdfGenerator.ts      # jsPDF document generators
│   └── store/
│       └── useSubscriptionStore.ts # Zustand store with persistence
├── .gitignore
├── AGENTS.md                    # Next.js agent rules
├── eslint.config.mjs            # ESLint flat config
├── next.config.ts               # Next.js configuration
├── package.json                 # Dependencies & scripts
├── README.md                    # Default Next.js README
└── tsconfig.json                # TypeScript configuration
```

---

## Core Features

### 1. 4-Step Subscription Wizard (`/subscribe`)

| Step | Component | Purpose | Key Fields |
|------|-----------|---------|------------|
| 1 | `Step1Client` | Client personal info + optional guardian | name, email, phone, DOB, is_minor, guardian_* |
| 2 | `Step2Realtor` | Assigned realtor details | name, email, phone, license |
| 3 | `Step3ROIPlan` | Property + financial terms | address, price, ROI%, duration, plan_type |
| 4 | `Step4ReviewSign` | Summary + signatures + submit | client/guardian signatures, terms acceptance |

**Progress Indicators**: Animated stepper with connectors, progress bar, step icons

**Navigation**: Next/Previous buttons with validation gating

**Persistence**: Zustand store with `localStorage` persistence across refreshes

### 2. Admin Dashboard (`/admin`)

Three tabs with real-time data from Supabase:

| Tab | Functionality |
|-----|---------------|
| **Verification** | List pending agreements, review details, verify (status → `verified`), open for admin signing |
| **24h Alerts** | Auto-generated warnings for pending verifications, quick navigate to verification |
| **ROI Override** | Modify ROI% for verified/active agreements with modal confirmation |

**Admin Signing Flow**: Opens modal with `AgreementTemplate` + `SignaturePad` → signs → status → `active` → `signed_at` timestamp

### 3. Agreement Preview (`/agreement/[id]`)

- Fetches single agreement by UUID from Supabase
- Renders `AgreementTemplate` with signatures
- Download options: Full Agreement PDF, Schedule A PDF
- Print-optimized CSS (`@media print`)
- Error/loading states with animations

### 4. Digital Signatures

- Canvas-based drawing (mouse + touch support)
- Grid background for guidance
- Clear button, disabled state when empty
- Base64 PNG data URLs stored in Supabase
- Required: Client (always), Guardian (if minor), Realtor, Admin (for activation)

### 5. Real-Time Payment Calculations

```
Total ROI = Property Price × (ROI% / 100) × (Duration / 12)
Total Amount = Property Price + Total ROI
Down Payment = Total Amount × 20%
Monthly Payment = (Total Amount - Down Payment) / Duration
```

Auto-updates as user types in Step 3.

### 6. PDF Generation

| Function | Output | Use Case |
|----------|--------|----------|
| `generateAgreementPDF()` | Full legal agreement | Client records, legal filing |
| `generateScheduleA()` | Payment schedule only | Quick reference, payment tracking |

Both return `Blob` for `file-saver` download.

---

## User Flows

### Client Flow (Happy Path)

```mermaid
graph TD
    A[Landing Page] --> B[/subscribe - Step 1: Client Info]
    B --> C{Minor?}
    C -->|Yes| D[Guardian Fields Shown]
    C -->|No| E[Step 2: Realtor]
    D --> E
    E --> F[Step 3: Property + ROI]
    F --> G[Real-time Calculations]
    G --> H[Step 4: Review & Sign]
    H --> I[Client Signature]
    I --> J{Minor?}
    J -->|Yes| K[Guardian Signature]
    J -->|No| L[Terms Acceptance]
    K --> L
    L --> M[Submit to /api/subscribe]
    M --> N[Success: Agreement ID]
    N --> O[View Agreement Page]
```

### Admin Flow

```mermaid
graph TD
    A[/admin Dashboard] --> B[Tab: Verification]
    B --> C[See Pending List]
    C --> D[Review Agreement Modal]
    D --> E{Action}
    E -->|Verify| F[status: verified]
    E -->|Sign & Activate| G[Admin Signature Pad]
    G --> H[status: active, signed_at]
    E -->|Override ROI| I[ROI Override Modal]
    I --> J[Update roi_percentage]
    
    A --> K[Tab: 24h Alerts]
    K --> L[Auto-generated from pending]
    L --> M[Click Review → Verification Tab]
    
    A --> N[Tab: ROI Override]
    N --> O[List verified/active]
    O --> I
```

---

## Component Documentation

### `AgreementTemplate` (`src/components/AgreementTemplate.tsx`)

**Purpose**: Reusable, print-ready agreement document renderer.

**Props**:
```typescript
interface AgreementTemplateProps {
  data: Subscription;           // Full agreement data
  showSignatures?: boolean;     // Default: true
  className?: string;           // Additional CSS classes
  forPrint?: boolean;           // Print-optimized layout
}
```

**Sections Rendered**:
1. Header with Landvest branding + Agreement ID + Date
2. Parties (Client + Guardian if minor, Realtor)
3. Property Description
4. Financial Terms (ROI, Plan, Duration, Down/Monthly/Total)
5. Terms & Conditions (8-9 numbered clauses, dynamic for minors)
6. Signatures (Client, Guardian, Realtor, Admin) with status
7. Footer with company info + confidentiality notice

**Styling**: Georgia serif font, 1.7 line-height, print media queries

---

### `SignaturePad` (`src/components/SignaturePad.tsx`)

**Purpose**: Canvas-based signature capture with touch/mouse support.

**Props**:
```typescript
interface SignaturePadProps {
  value: string | null;         // Base64 PNG data URL
  onChange: (value: string | null) => void;
  height?: number;              // Default: 150
  width?: number | string;      // Default: '100%'
  backgroundColor?: string;     // Default: '#ffffff'
  penColor?: string;            // Default: '#0B1D3A'
  penWidth?: number;            // Default: 2.5
}
```

**Features**:
- Device pixel ratio aware (crisp on retina)
- Grid background (20px spacing)
- Placeholder overlay when empty
- Clear button (enabled only when signed)
- Touch + mouse event handling
- `aria-label` for accessibility

**Returns**: Base64 PNG data URL via `onChange`

---

### `Step1Client` (`src/components/wizard/Step1Client.tsx`)

**Fields**: client_name, client_email, client_phone, client_dob, is_minor + conditional guardian fields

**Validation**:
- Required: name, email (format), phone, DOB
- If `is_minor`: guardian_name, guardian_email (format), guardian_phone
- Inline error messages with animated entrance
- Blur validation + clear-on-focus

**Animation**: Staggered `motion.div` entrance (0.1s delays)

---

### `Step2Realtor` (`src/components/wizard/Step2Realtor.tsx`)

**Fields**: realtor_name, realtor_email, realtor_phone, realtor_license

**Validation**: All required, email format check

**UI**: 2-column grid, animated entrance, info card about verified realtors

---

### `Step3ROIPlan` (`src/components/wizard/Step3ROIPlan.tsx`)

**Fields**:
- property_address (textarea)
- property_price (number)
- roi_percentage (number, 0.1-100)
- contract_duration (number, 1-360 months)
- plan_type (radio: monthly/quarterly/yearly)

**Real-Time Calculations** (`useMemo` + `useEffect`):
```typescript
const calculatedValues = useMemo(() => {
  const price = formData.property_price || 0;
  const roi = (formData.roi_percentage || 0) / 100;
  const duration = formData.contract_duration || 0;
  if (price && roi && duration) {
    const totalROI = price * roi * (duration / 12);
    const totalAmount = price + totalROI;
    const downPayment = totalAmount * 0.2;
    const monthlyPayment = (totalAmount - downPayment) / duration;
    return { down_payment, monthly_payment, total_roi, total_amount };
  }
}, [price, roi, duration]);
```

**Auto-sync**: `useEffect` pushes calculated values to store

**Display**: Animated summary cards (Down Payment, Monthly, Total) + breakdown table

---

### `Step4ReviewSign` (`src/components/wizard/Step4ReviewSign.tsx`)

**Sections**:
1. **Agreement Summary** - Animated definition list of all entered data
2. **Client Signature** - Required `SignaturePad`
3. **Guardian Signature** - Conditional (if minor)
4. **Terms Acceptance** - Required checkbox
5. **Submit** - POST to `/api/subscribe` (expects `{ id }` response)

**Error Handling**: Network errors, validation errors displayed in animated alert

**State**: `isSubmitting` from store disables button, shows loading

---

### `SubscribePage` (`src/app/subscribe/page.tsx`)

**Orchestrates** the 4-step wizard:
- Step registry with components, icons, descriptions
- Progress bar (animated width)
- Step indicators (completed/active/pending with connectors)
- Animated transitions between steps (`AnimatePresence`)
- Success screen on `agreementId` with View Agreement / New Agreement

---

### `AdminPage` (`src/app/admin/page.tsx`)

**State**:
- `subscriptions[]` from Supabase
- `selectedAgreement` for review modal
- `adminSignature` for signing
- `overrideROI` input for modal
- `activeTab` (verification/alerts/override)

**Data Derivation**:
```typescript
const pendingVerifications = subscriptions.filter(s => s.status === 'pending_verification');
const alerts = pendingVerifications.map(s => ({ ... }));
```

**Actions**:
- `fetchSubscriptions()` - orders by `created_at` desc
- `handleVerify(id)` - status → `verified`
- `handleROIOverride(id)` - update `roi_percentage`
- `handleAdminSign(id)` - add admin signature, status → `active`, set `signed_at`

**UI**: Stat cards, tab navigation with badge counts, animated lists, modals with `AnimatePresence`

---

### `AgreementPage` (`src/app/agreement/[id]/page.tsx`)

**Flow**:
1. `useParams()` → `id`
2. `fetchAgreement()` from Supabase (`.single()`)
3. Loading → Error → Success states
4. Header with actions (Print, Download Agreement, Download Schedule A)
5. Quick summary grid (Client, Property, Financial)
6. `AgreementTemplate` in print-optimized card
7. Print CSS hides header/footer/actions

**PDF Download**:
```typescript
const handleDownloadPDF = async (type: 'agreement' | 'scheduleA') => {
  const blob = type === 'agreement' 
    ? generateAgreementPDF(agreement)
    : generateScheduleA(agreement);
  saveAs(blob, `${type}-${agreement.id.slice(0, 8)}.pdf`);
};
```

---

## State Management

### `useSubscriptionStore` (`src/store/useSubscriptionStore.ts`)

**Zustand store with `persist` middleware** (localStorage key: `subscription-wizard`)

**State Shape**:
```typescript
interface SubscriptionState {
  currentStep: 1 | 2 | 3 | 4;
  formData: Partial<Subscription>;
  agreementId: string | null;
  isSubmitting: boolean;
  error: string | null;
  
  // Actions
  setStep: (step) => void;
  nextStep: () => void;
  prevStep: () => void;
  updateFormData: (data) => void;
  resetForm: () => void;
  setAgreementId: (id) => void;
  setSubmitting: (bool) => void;
  setError: (error) => void;
  getFormData: () => FormData;
}
```

**Persisted Fields**: `currentStep`, `formData`, `agreementId`

**Initial Form Data**: All fields with empty defaults (strings='', numbers=0, boolean=false, plan_type='monthly')

**Usage**: Imported in all wizard steps, SubscribePage, Step4ReviewSign

---

## Data Layer & Supabase Integration

### Client (`src/lib/supabase.ts`)

```typescript
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'public-anon-key';
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

### Type Definition (`Subscription`)

```typescript
export type Subscription = {
  id: string;                    // UUID from Supabase
  created_at: string;            // ISO timestamp
  client_id: string;             // Auth user ID (unused currently)
  client_name: string;
  client_email: string;
  client_phone: string;
  client_dob: string;            // YYYY-MM-DD
  is_minor: boolean;
  guardian_name?: string;
  guardian_email?: string;
  guardian_phone?: string;
  realtor_name?: string;
  realtor_email?: string;
  realtor_phone?: string;
  realtor_license?: string;
  property_address: string;
  property_price: number;
  roi_percentage: number;
  plan_type: 'monthly' | 'quarterly' | 'yearly';
  down_payment: number;
  monthly_payment: number;
  contract_duration: number;
  status: 'draft' | 'pending_verification' | 'verified' | 'active' | 'completed';
  signatures: {
    client?: string;    // Base64 PNG
    guardian?: string;
    realtor?: string;
    admin?: string;
  };
  signed_at?: string;            // ISO timestamp when fully executed
};
```

### Queries Used

| Location | Query |
|----------|-------|
| AdminPage | `select('*').order('created_at', { ascending: false })` |
| AgreementPage | `select('*').eq('id', id).single()` |
| AdminPage (verify) | `update({ status: 'verified' }).eq('id', id)` |
| AdminPage (ROI override) | `update({ roi_percentage: newROI }).eq('id', id)` |
| AdminPage (admin sign) | `update({ signatures: {..., admin}, status: 'active', signed_at }).eq('id', id)` |
| Step4ReviewSign (submit) | POST to `/api/subscribe` (not implemented in current codebase) |

> **Note**: The `/api/subscribe` endpoint is referenced but not implemented. The current codebase expects it to return `{ id: string }`.

---

## PDF Generation

### `generateAgreementPDF(data: Subscription): Blob`

**Full legal agreement** with:
- Title block (centered)
- Agreement Details (ID, Date, Status)
- Client Information (with guardian section if minor)
- Realtor Information
- Property Information
- Financial Terms (3-column grid + total)
- Terms & Conditions (numbered list, dynamic for minors)
- Signatures section (status per party)
- Footer with company info

**jsPDF Config**: A4 portrait, mm units, Helvetica font

---

### `generateScheduleA(data: Subscription): Blob`

**Payment schedule only**:
- Header: "SCHEDULE A - PROPERTY CO-OWNERSHIP TERMS"
- Key fields (Agreement ID, Property, Client, ROI, Plan, Down, Monthly, Duration)
- Payment schedule table (up to 12 payments shown, then "...")

**jsPDF Config**: Same as above

---

## Styling & Design System

### CSS Variables (`src/app/globals.css`)

```css
:root {
  --background: #FAFAF8;
  --foreground: #0B1D3A;
  --primary: #0B1D3A;
  --primary-light: #1A3C5E;
  --accent: #D4A843;        /* Gold */
  --accent-light: #F5E6C8;
  --accent-dark: #C8962E;
  --success: #10B981;
  --warning: #F59E0B;
  --error: #EF4444;
  --whatsapp: #25D366;
}
```

### Tailwind v4 `@theme inline` Mapping

Maps CSS variables to Tailwind utilities:
- `bg-background`, `text-foreground`
- `bg-primary`, `bg-primary-light`
- `bg-accent`, `bg-accent-light`, `bg-accent-dark`
- `text-success`, `text-warning`, `text-error`
- `font-sans` (Inter), `font-display` (Playfair)

### Custom Animations

```css
--animate-fade-in: fadeIn 0.5s ease-out;
--animate-slide-up: slideUp 0.6s ease-out;
--animate-slide-down: slideDown 0.4s ease-out;
--animate-scale-in: scaleIn 0.3s ease-out;
--animate-shimmer: shimmer 2s infinite;
```

### `@utility` Classes (Tailwind v4)

| Utility | Purpose |
|---------|---------|
| `bg-gradient-primary` | Primary gradient |
| `bg-gradient-accent` | Gold gradient |
| `bg-gradient-hero` | Hero section gradient |
| `bg-gradient-card` | Card background gradient |
| `text-gradient-accent` | Gold text gradient |
| `glass` | Frosted glass effect |
| `glass-dark` | Dark frosted glass |
| `shimmer` | Loading shimmer |
| `btn-primary` | Primary button |
| `btn-accent` | Gold button |
| `btn-whatsapp` | WhatsApp green button |
| `btn-outline` | Outlined primary |
| `btn-ghost` | Subtle button |
| `btn-success` | Green success button |
| `input-field` | Form input base |
| `input-error` | Error state input |
| `card` | Card base |
| `card-hover` | Hover lift effect |
| `step-indicator` | Wizard step circle |
| `step-active` | Active step style |
| `step-completed` | Completed step style |
| `step-pending` | Pending step style |
| `step-connector` | Step connector line |
| `connector-active` | Active connector |
| `connector-completed` | Completed connector |
| `connector-pending` | Pending connector |
| `form-field` | Form field spacing |

### Fonts

- **Inter**: Variable font, body text, UI
- **Playfair Display**: Weights 400-900, headings, display text (`font-display` utility)

---

## Configuration Files

### `next.config.ts`

```typescript
const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};
```

### `tsconfig.json`

- Target: ES2017
- Strict: true
- Module: esnext (bundler resolution)
- Path aliases: `@/*` → `./src/*`
- Next.js plugin enabled

### `eslint.config.mjs`

- Extends: `eslint-config-next/core-web-vitals` + `eslint-config-next/typescript`
- Ignores: `.next/`, `out/`, `build/`, `next-env.d.ts`

### `package.json` Scripts

```json
{
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "eslint"
}
```

---

## Development Setup

### Prerequisites
- Node.js 20+
- npm/yarn/pnpm/bun

### Installation
```bash
cd landvest-demo
npm install
```

### Environment Variables

Create `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
# or
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

### Database Schema (Supabase)

```sql
create table subscriptions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamp with time zone default now(),
  client_id uuid references auth.users(id),
  client_name text not null,
  client_email text not null,
  client_phone text not null,
  client_dob date not null,
  is_minor boolean default false,
  guardian_name text,
  guardian_email text,
  guardian_phone text,
  realtor_name text,
  realtor_email text,
  realtor_phone text,
  realtor_license text,
  property_address text not null,
  property_price numeric not null,
  roi_percentage numeric not null,
  plan_type text check (plan_type in ('monthly', 'quarterly', 'yearly')) default 'monthly',
  down_payment numeric not null,
  monthly_payment numeric not null,
  contract_duration integer not null,
  status text check (status in ('draft', 'pending_verification', 'verified', 'active', 'completed')) default 'draft',
  signatures jsonb default '{}'::jsonb,
  signed_at timestamp with time zone
);
```

### Run Development Server
```bash
npm run dev
# Opens http://localhost:3000
```

### Lint
```bash
npm run lint
```

### Build for Production
```bash
npm run build
npm run start
```

---

## Deployment

### Vercel (Recommended)

1. Push to GitHub/GitLab/Bitbucket
2. Import project in Vercel
3. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` (or `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`)
4. Deploy

### Environment Variables for Production

Ensure these are set in Vercel dashboard:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` (or `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`)

### Build Output

- Static assets in `.next/static/`
- Serverless functions for dynamic routes
- Edge-ready (App Router)

---

## Known Limitations & TODO

1. **Missing API Route**: `/api/subscribe` POST endpoint not implemented - required for Step 4 submission
2. **No Authentication**: Client-side only, no user auth/authorization
3. **No Email Notifications**: Verification, signing, alerts not emailed
4. **No Realtor Portal**: Realtors cannot sign independently
5. **No Payment Integration**: Down/monthly payments not processed
6. **Single Admin**: No role-based access control
7. **Client-side PDF**: Could move to server for better font support
8. **No Tests**: No unit/integration/e2e tests configured

---

## File Reference Quick Index

| File | Purpose |
|------|---------|
| `src/app/page.tsx` | Landing page with mode selector |
| `src/app/layout.tsx` | Root layout, fonts, metadata |
| `src/app/globals.css` | Design system, utilities, animations |
| `src/app/subscribe/page.tsx` | Wizard orchestrator |
| `src/app/admin/page.tsx` | Admin dashboard |
| `src/app/agreement/[id]/page.tsx` | Agreement preview + PDF download |
| `src/components/wizard/Step1Client.tsx` | Client + guardian form |
| `src/components/wizard/Step2Realtor.tsx` | Realtor form |
| `src/components/wizard/Step3ROIPlan.tsx` | Property + financial calculator |
| `src/components/wizard/Step4ReviewSign.tsx` | Review + signatures + submit |
| `src/components/AgreementTemplate.tsx` | Agreement document renderer |
| `src/components/SignaturePad.tsx` | Signature canvas |
| `src/store/useSubscriptionStore.ts` | Wizard state (Zustand) |
| `src/lib/supabase.ts` | Supabase client + types |
| `src/lib/pdfGenerator.ts` | PDF generation (jsPDF) |

---

*Documentation generated for Landvest Co-Ownership Platform v0.1.0*