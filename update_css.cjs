const fs = require('fs');

const css = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');
@import "tailwindcss";

@variant dark (&:where(.dark, .dark *));

@theme {
  --font-sans: "Inter", ui-sans-serif, system-ui, sans-serif;
  --font-display: "Plus Jakarta Sans", sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, monospace;

  /* Premium neutral palette */
  --color-slate-50: #f8fafc;
  --color-slate-100: #f1f5f9;
  --color-slate-200: #e2e8f0;
  --color-slate-300: #cbd5e1;
  --color-slate-400: #94a3b8;
  --color-slate-500: #64748b;
  --color-slate-600: #475569;
  --color-slate-700: #334155;
  --color-slate-800: #1e293b;
  --color-slate-900: #0f172a;
  --color-slate-950: #020617;

  /* Modern Medical SaaS Palette - Primary Teal (#0EA5A4) */
  --color-brand-50: #f0fdfc;
  --color-brand-100: #ccfbf9;
  --color-brand-200: #99f6f3;
  --color-brand-300: #5eead9;
  --color-brand-400: #2dd4bf;
  --color-brand-500: #0ea5a4; /* Exact target */
  --color-brand-600: #0d9488;
  --color-brand-700: #0f766e;
  --color-brand-800: #115e59;
  --color-brand-900: #134e4a;
  --color-brand-950: #042f2e;

  /* Secondary Blue (#2563EB) */
  --color-accent-50: #eff6ff;
  --color-accent-100: #dbeafe;
  --color-accent-500: #3b82f6;
  --color-accent-600: #2563eb; /* Target */
  --color-accent-700: #1d4ed8;

  --color-success-500: #16a34a;
  --color-warning-500: #f59e0b;
  --color-danger-500: #dc2626;

  --shadow-premium: 0 4px 20px -2px rgba(0, 0, 0, 0.05), 0 0 3px rgba(0,0,0,0.02);
  --shadow-premium-hover: 0 10px 30px -4px rgba(0, 0, 0, 0.1), 0 0 3px rgba(0,0,0,0.03);
  
  --shadow-premium-dark: 0 4px 20px -2px rgba(0, 0, 0, 0.4), 0 0 3px rgba(255,255,255,0.02);
  --shadow-premium-hover-dark: 0 10px 30px -4px rgba(0, 0, 0, 0.6), 0 0 3px rgba(255,255,255,0.04);
}

/* Base resets and custom scrollbars */
html, body, #root {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100%;
  font-family: var(--font-sans);
  background-color: var(--color-slate-50);
  color: var(--color-slate-900);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

.dark body {
  background-color: var(--color-slate-950);
  color: var(--color-slate-50);
}

/* Typography refinements */
h1, h2, h3, h4, h5, h6, .font-display {
  font-family: var(--font-display);
  letter-spacing: -0.02em;
}

/* Scrollbar */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
::-webkit-scrollbar-track {
  background: transparent;
}
::-webkit-scrollbar-thumb {
  background: var(--color-slate-300);
  border-radius: 9999px;
}
.dark ::-webkit-scrollbar-thumb {
  background: var(--color-slate-800);
}
::-webkit-scrollbar-thumb:hover {
  background: var(--color-slate-400);
}

/* Glass effect */
.glass-panel {
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.4);
}
.dark .glass-panel {
  background: rgba(15, 23, 42, 0.6); /* slate-900 approx */
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.05);
}

/* Premium card styling */
.premium-card {
  background: white;
  border: 1px solid var(--color-slate-200);
  border-radius: 1.25rem; /* 20px */
  box-shadow: var(--shadow-premium);
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}
.premium-card:hover {
  box-shadow: var(--shadow-premium-hover);
  transform: translateY(-2px);
}
.dark .premium-card {
  background: var(--color-slate-900);
  border: 1px solid var(--color-slate-800);
  box-shadow: var(--shadow-premium-dark);
}
.dark .premium-card:hover {
  box-shadow: var(--shadow-premium-hover-dark);
}

/* Input styles */
.premium-input {
  width: 100%;
  padding: 0.875rem 1rem;
  background-color: var(--color-slate-50);
  border: 1px solid var(--color-slate-200);
  border-radius: 0.75rem;
  outline: none;
  transition: all 0.2s ease;
  color: var(--color-slate-900);
  font-size: 0.875rem;
}
.premium-input:focus {
  background-color: white;
  border-color: var(--color-brand-500);
  box-shadow: 0 0 0 3px var(--color-brand-100);
}
.dark .premium-input {
  background-color: var(--color-slate-900);
  border-color: var(--color-slate-800);
  color: var(--color-slate-50);
}
.dark .premium-input:focus {
  background-color: var(--color-slate-950);
  border-color: var(--color-brand-600);
  box-shadow: 0 0 0 3px rgba(14, 165, 164, 0.2);
}

/* Base button */
.premium-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.75rem 1.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  border-radius: 0.75rem;
  transition: all 0.2s ease;
  outline: none;
  cursor: pointer;
  gap: 0.5rem;
}
.premium-button:active {
  transform: scale(0.97);
}

.btn-primary {
  background: var(--color-brand-500);
  color: white;
  border: 1px solid transparent;
  box-shadow: 0 4px 14px 0 rgba(14, 165, 164, 0.39);
}
.btn-primary:hover {
  background: var(--color-brand-600);
  box-shadow: 0 6px 20px rgba(14, 165, 164, 0.23);
}
.dark .btn-primary {
  box-shadow: 0 4px 14px 0 rgba(14, 165, 164, 0.2);
}

.btn-secondary {
  background: white;
  color: var(--color-slate-700);
  border: 1px solid var(--color-slate-200);
  box-shadow: 0 1px 2px rgba(0,0,0,0.05);
}
.btn-secondary:hover {
  background: var(--color-slate-50);
  border-color: var(--color-slate-300);
}
.dark .btn-secondary {
  background: var(--color-slate-800);
  color: var(--color-slate-200);
  border: 1px solid var(--color-slate-700);
}
.dark .btn-secondary:hover {
  background: var(--color-slate-700);
  border-color: var(--color-slate-600);
}

/* Base Tables */
.modern-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
}
.modern-table th {
  background-color: var(--color-slate-50);
  color: var(--color-slate-500);
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 1rem;
  text-align: left;
  border-bottom: 1px solid var(--color-slate-200);
  position: sticky;
  top: 0;
  z-index: 10;
}
.dark .modern-table th {
  background-color: var(--color-slate-900);
  color: var(--color-slate-400);
  border-bottom-color: var(--color-slate-800);
}
.modern-table td {
  padding: 1rem;
  font-size: 0.875rem;
  color: var(--color-slate-700);
  border-bottom: 1px solid var(--color-slate-100);
  vertical-align: middle;
}
.dark .modern-table td {
  color: var(--color-slate-300);
  border-bottom-color: var(--color-slate-800/50);
}
.modern-table tbody tr:hover td {
  background-color: var(--color-slate-50);
}
.dark .modern-table tbody tr:hover td {
  background-color: var(--color-slate-800/50);
}

/* Badge styles */
.badge {
  display: inline-flex;
  align-items: center;
  padding: 0.25rem 0.625rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.025em;
}
.badge-success { background: #dcfce7; color: #166534; }
.badge-warning { background: #fef3c7; color: #92400e; }
.badge-danger { background: #fee2e2; color: #991b1b; }
.badge-brand { background: var(--color-brand-100); color: var(--color-brand-700); }
.badge-neutral { background: var(--color-slate-100); color: var(--color-slate-700); }

.dark .badge-success { background: rgba(22, 163, 74, 0.2); color: #4ade80; border: 1px solid rgba(22,163,74,0.3); }
.dark .badge-warning { background: rgba(245, 158, 11, 0.2); color: #fbbf24; border: 1px solid rgba(245,158,11,0.3); }
.dark .badge-danger { background: rgba(220, 38, 38, 0.2); color: #f87171; border: 1px solid rgba(220,38,38,0.3); }
.dark .badge-brand { background: rgba(14, 165, 164, 0.2); color: #2dd4bf; border: 1px solid rgba(14,165,164,0.3); }
.dark .badge-neutral { background: var(--color-slate-800); color: var(--color-slate-300); border: 1px solid var(--color-slate-700); }
`;
fs.writeFileSync('src/index.css', css);
console.log('CSS Updated');
