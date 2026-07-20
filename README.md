# CareOS - Smart Enterprise Clinical Operating System

CareOS is an enterprise-grade, secure, and lightning-fast **Practice Management and Electronic Health Records (EHR)** platform. Designed as a comprehensive "Clinical Operating System," CareOS consolidates medical records, clinical workflows, smart scheduling, medical inventory, laboratory ordering, integrated insurance adjudication, financial ledger billing, and AI-driven clinical assistants into a unified modern experience.

This documentation serves as the master specification, deployment blueprint, database guide, and operator manual for **CareOS Version 1.0.0**.

---

## 📖 Master Documentation Index

For exhaustive, production-ready specifications, please navigate to the respective technical modules:

1. **[Database Schema Blueprint (`/docs/DATABASE.md`)](./docs/DATABASE.md)**
   * Complete schema layouts, data types, indexes, and Row-Level Security (RLS) policies.
2. **[API and Service Integrations Guide (`/docs/API.md`)](./docs/API.md)**
   * Endpoint structures, payload examples, security context, and the offline-safe `dbSim` engine.
3. **[Enterprise User Operator Manual (`/docs/USER_MANUAL.md`)](./docs/USER_MANUAL.md)**
   * Role-specific workflows for Clinic Owners, Doctors, Receptionists, Lab Technicians, Accountants, and Admins.
4. **[Developer Architecture Guide (`/docs/DEVELOPER_GUIDE.md`)](./docs/DEVELOPER_GUIDE.md)**
   * Architecture, code quality standards, state management, UI design, and TypeScript practices.
5. **[Version Changelog (`/docs/CHANGELOG.md`)](./docs/CHANGELOG.md)**
   * Milestone tracking, feature completion log, and Version 1.0.0 release notes.
6. **[Production Readiness & Verification Checklist (`/docs/PRODUCTION_CHECKLIST.md`)](./docs/PRODUCTION_CHECKLIST.md)**
   * Known limitations, backup and disaster recovery plans, and pre-deployment verification lists.
7. **[Final Release Certification Report (`/docs/FINAL_RELEASE_REPORT.md`)](./docs/FINAL_RELEASE_REPORT.md)**
   * Overall metrics, design scores, architectural assessment, and final readiness declaration.

---

## 🛠️ Technology Stack

CareOS is built on a resilient, modern full-stack architecture tailored for low-latency operational environments and strict HIPAA alignment:

* **Client Engine**: React 18+ with TypeScript (compiled via Vite)
* **Design System**: Tailwind CSS with Radix UI headless components
* **Animation Engine**: Framer Motion (imported from `motion/react`)
* **Icons**: Lucide React
* **Backend Runtime**: Express.js server in Node.js (bundled with `esbuild` for production)
* **Durable Cloud Persistence**: Supabase PostgreSQL with fully enforced multi-tenant Row Level Security (RLS)
* **Offline-Safe Failover State**: `dbSim.ts` locally persistent, schema-matched Indexed/Local storage engine
* **Generative Intelligence**: Google Gen AI SDK (`@google/genai`) leveraging Gemini 1.5 & 2.0 architectures

---

## 📁 System Folder Structure

```
├── .env.example              # Environment variable declarations blueprint
├── index.html                # Main SPA HTML container with SEO and PWA meta
├── package.json              # Direct and peer dependencies, build & run scripts
├── server.ts                 # Full-stack API proxy and Express asset distributor
├── tsconfig.json             # Core TypeScript compiler settings
├── vite.config.ts            # Vite asset bundler configuration
├── public/
│   ├── manifest.json         # PWA Progressive Web App specification
│   ├── sw.js                 # Offline service worker with caching protocols
│   ├── robots.txt            # Search crawler directives
│   └── sitemap.xml           # SEO sitemap indexes
├── src/
│   ├── main.tsx              # System entry point with ServiceWorker registration
│   ├── App.tsx               # Main component routing and global network overlays
│   ├── types.ts              # Global TypeScript models, types, and enums
│   ├── index.css             # Main stylesheet injecting Tailwind directives
│   ├── components/           # Extracted UI Views, Forms, Modals, and Modules
│   │   ├── AuthView.tsx              # Secure Clinic Portal and multi-role Auth
│   │   ├── DashboardOverview.tsx     # Central metric dashboards
│   │   ├── PatientsManagement.tsx    # Master Patient Index
│   │   ├── PatientProfileView.tsx    # Single Unified Patient EHR Profile
│   │   ├── BillingManagement.tsx     # Invoices, ledger payments, and claims
│   │   ├── LaboratoryManagement.tsx  # Sample workflows, blood labs, imaging
│   │   ├── InventoryManagement.tsx   # Pharmacy stocks, low quantity alerts
│   │   ├── CareOSAI.tsx              # Voice dictation and clinical summarize tools
│   │   ├── ErrorBoundary.tsx         # Disaster recovery UI with logs diagnostic
│   │   └── ...                       # Secondary and structural layouts
│   ├── contexts/             # Global React state providers
│   │   ├── AuthContext.tsx           # Session management and RBAC rules
│   │   ├── ThemeContext.tsx          # Eye-care clinical dark/light mode
│   │   └── ToastContext.tsx          # Real-time event notifications
│   ├── lib/
│   │   └── dbSim.ts                  # Local clinical state simulation engine
│   └── supabase/
│       ├── client.ts                 # Supabase client wrapper
│       └── schema.sql                # Production PostgreSQL tables and RLS DDL
```

---

## 🚀 Installation & Quick Start

### 1. Prerequisites
Ensure you have the following software installed:
* Node.js v18 or newer
* npm v9 or newer

### 2. Clone and Install Dependencies
```bash
git clone <repository_url>
cd careos
npm install
```

### 3. Setup Environment Variables
Duplicate the example environment file and populate it with credentials:
```bash
cp .env.example .env
```
Open `.env` and fill in:
* `SUPABASE_URL` and `SUPABASE_ANON_KEY`
* `GEMINI_API_KEY` (server-side, never exposed to clients)

### 4. Boot Local Development Server
To launch CareOS in development mode (with Hot Module Replacement bypassed for sequential compiler safety):
```bash
npm run dev
```
The server will bind to `http://localhost:3000`.

### 5. Build for Production Deployment
To generate optimized production static assets and compile the TypeScript Express backend into a single consolidated server bundle:
```bash
npm run build
```
This script compiles the backend server code into `dist/server.cjs` via `esbuild` and saves the client app inside `dist/`.

To boot the compiled production container:
```bash
npm run start
```

---

## 🛡️ Clinical Security & HIPAA Protocols

CareOS incorporates core architectural practices to support health data confidentiality:
1. **No External API Key Exposure**: All requests targeting AI services (Gemini) pass through server-side proxy routes (`/api/ai/*`) securing sensitive credentials.
2. **Multi-Tenant Isolation**: RLS is systematically enabled on all PostgreSQL tables. Tenant isolation relies on the user's validated clinic ID linked with `auth.uid()`.
3. **Local Audit Trail**: A dedicated `audit_logs` model records security-sensitive operations (accessing charts, updating prescriptions, altering ledger payments) with user details and timestamps.
4. **Resilient Offline Fallback**: In the event of network disruption, CareOS automatically slips into a secure offline mode, persisting EHR changes in-memory and to `localStorage` before safely syncing upon reconnection.
