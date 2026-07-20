# CareOS - Developer Onboarding & Architecture Guide

This guide is designed for engineers, testers, and system maintainers onboarding to the CareOS codebase. It specifies our architectural patterns, typing standards, UI guidelines, and compilation steps.

---

## 🏛️ 1. Full-Stack System Architecture

CareOS employs a full-stack, single-repository architecture containing both the client application and a proxy backend service.

```
       ┌──────────────────────────────────────────────┐
       │                 CLIENT LAYER                 │
       │                                              │
       │  React SPA (Vite) ──► global contexts        │
       │       │                                      │
       │       ├──► Supabase SDK ──► Prod DB          │
       │       └──► local dbSim  ──► Sandbox Cache   │
       └──────────────────────┬───────────────────────┘
                              │
                    JSON POST requests (/api/*)
                              │
                              ▼
       ┌──────────────────────────────────────────────┐
       │                BACKEND LAYER                 │
       │                                              │
       │  Express Proxy Gate (server.ts)              │
       │       │                                      │
       │       └──► Google Gen AI SDK (Gemini)        │
       └──────────────────────────────────────────────┘
```

1. **Client Single Page Application (SPA)**: Built using React 18 and compiled via Vite. The client reads/writes transactional clinical and financial data directly through Supabase or falls back onto `dbSim` when in offline sandbox environments.
2. **Express Server Proxy API**: A Node.js Express server (`server.ts`) handles asset distribution in production. Crucially, it acts as an API proxy gate, handling Gemini AI SDK operations server-side to prevent client-side API key leakage.

---

## 💅 2. Coding and Styling Standards

### TypeScript Strict Enforcement
* **Absolute Type Safety**: All data structures must be fully typed. Avoid the use of `any` except when typecasting third-party untyped components (such as older UI libraries).
* **Named Imports Only**: To support Tree-Shaking, always import named exports. Do not use wildcard imports or object destructuring on entire namespace libraries.
* **Standard Enums**: Use standard TypeScript `enum` declarations. Never use `const enum`, as they are stripped during compiling and can break downstream modular bundling.
* **Import Declarations**: Place all type and component imports strictly at the top of code files.

### Styling with Tailwind CSS
* **Utility-First**: Style components exclusively using Tailwind CSS utility classes. Avoid creating custom `.css` files.
* **Responsive Design**: Develop mobile-first using responsive class prefixes (`sm:`, `md:`, `lg:`, `xl:`). 
* **UI Theme Colors**: Match the core CareOS dark and light themes:
  * Brand Primary: `text-brand-600`, `bg-brand-600` (Classic deep slate medical brand).
  * Backgrounds: `bg-slate-50` / `dark:bg-slate-950`.
  * Cards: `bg-white` / `dark:bg-slate-900`.
  * Borders: `border-slate-200` / `dark:border-slate-800`.

### React Best Practices
* **Component Modularity**: Keep files under 1,000 lines. Break large dashboard or wizard views into smaller, sub-components placed under `src/components/`.
* **State Encapsulation**: Declare React state close to where it is consumed. Use global React Contexts (`AuthContext`, `ThemeContext`, `ToastContext`) strictly for cross-cutting concerns (authentication sessions, active themes, system alerts).
* **`useEffect` Safety**: Prevent infinite render loops by avoiding objects, arrays, or functions in dependency arrays. Prefer primitives (strings, numbers, booleans) or memoized state. Always clean up subscriptions and timers inside the return callback.
* **Stable Lists**: Always assign unique, deterministic `id` strings as keys when mapping over lists. Do not use index positions as keys on dynamic list items.

---

## 🧩 3. Reusable Components & Context APIs

CareOS includes several pre-built core utilities:

### A. Toast & Alerts System (`ToastContext.tsx`)
A declarative alert manager triggering beautiful, non-blocking floating toasts.

```typescript
import { useToast } from '../contexts/ToastContext';

const MyComponent = () => {
  const { showToast } = useToast();
  
  const handleAction = () => {
    try {
      // Execute operation...
      showToast('Operation completed successfully', 'success');
    } catch (err: any) {
      showToast(err.message || 'Execution failed', 'error');
    }
  };
};
```

### B. Disaster Recovery Error Boundary (`ErrorBoundary.tsx`)
A resilient error catcher wrapping routes or large modules. It catches unhandled runtime execution crashes, prevents full-screen freezes, and presents clinical users with a graceful diagnostic reporting interface.

```typescript
import ErrorBoundary from './components/ErrorBoundary';

const RootApp = () => (
  <ErrorBoundary>
    <MainWorkspace />
  </ErrorBoundary>
);
```

---

## 📦 4. Production Build & Bundling Process

CareOS employs a specialized compile and build sequence optimized for Node.js container environments.

### The Production Build Pipeline
The production build script executes a dual-phase compilation:
```bash
npm run build
```

This triggers the following sequential actions:
1. **Client Bundling**: `vite build` compiles React static assets (JS, HTML, CSS, assets) into optimized files written to the `/dist/` output directory.
2. **Server Bundling**: `esbuild server.ts --bundle --platform=node --format=cjs --packages=external --sourcemap --outfile=dist/server.cjs` compiles the TypeScript Express backend into a single consolidated, self-contained CommonJS executable file inside `/dist/server.cjs`.

### Production Deployment Command
To launch the fully-built full-stack application inside production containers or web servers:
```bash
npm run start
```
This runs `node dist/server.cjs`, launching Express to serve backend REST proxies alongside compiled client assets.
