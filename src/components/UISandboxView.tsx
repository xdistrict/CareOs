/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { useToast } from '../contexts/ToastContext';
import { CareOSSymbol } from './Logo';
import {
  Grid,
  Sparkles,
  AlertOctagon,
  HelpCircle,
  RotateCcw,
  RefreshCw,
  Bell,
  CheckCircle,
  AlertTriangle,
  Info,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';
import BrandIdentityView from './BrandIdentityView';

export default function UISandboxView() {
  const { showToast } = useToast();
  const [activeSimulation, setActiveSimulation] = useState<'none' | 'loading' | 'error_500' | 'not_found_404'>('none');
  const [mode, setMode] = useState<'branding' | 'sandbox'>('branding');

  const triggerToast = (type: 'success' | 'warning' | 'error' | 'info') => {
    const messages = {
      success: ['Consultation Saved', 'success', 'Patient record has been synchronized with Supabase.'],
      warning: ['Low Stock Warning', 'warning', 'Surgical masks are currently below critical levels.'],
      error: ['Authentication Failed', 'error', 'Incorrect passkey. Security policy trial limit exceeded.'],
      info: ['Database Seeded', 'info', 'Created 14 mock appointments for current clinic context.'],
    }[type];

    showToast(messages[0], type as any, messages[2]);
  };

  const handleTriggerLoading = () => {
    setActiveSimulation('loading');
    setTimeout(() => {
      setActiveSimulation('none');
      showToast('Decryption Complete', 'success', 'Secure patient clinical logs retrieved.');
    }, 2500);
  };

  if (activeSimulation === 'loading') {
    return (
      <div className="fixed inset-0 z-50 bg-slate-900/90 flex flex-col items-center justify-center text-slate-300 px-6 font-sans">
        <div className="flex flex-col items-center max-w-sm text-center">
          <div className="relative flex h-16 w-16 mb-6 animate-pulse">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success-400 opacity-20"></span>
            <CareOSSymbol colorTheme="dark" className="w-16 h-16 relative" />
          </div>
          <h2 className="text-lg font-display font-semibold tracking-tight text-white tracking-tight">Accessing Clinical Records</h2>
          <p className="text-xs text-slate-400 mt-2 leading-5">
            Synchronizing with Supabase database cluster... checking JWT bearer, enforcing row-level security constraints, decrypting records via AES-256...
          </p>
          <span className="text-[9px] text-brand-400 font-mono tracking-wider uppercase mt-4">HIPAA Standard Active</span>
        </div>
      </div>
    );
  }

  if (activeSimulation === 'error_500') {
    return (
      <div className="min-h-[500px] flex items-center justify-center p-6 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 animate-fade-in font-sans">
        <div className="w-full max-w-md text-center premium-card flex flex-col items-center">
          <div className="p-3 bg-danger-50 dark:bg-danger-950/40 text-danger-500 rounded-xl mb-4">
            <AlertOctagon className="h-10 w-10" />
          </div>
          <span className="text-[10px] font-bold text-danger-600 dark:text-danger-400 font-mono uppercase tracking-widest leading-3">
            Error Code 500
          </span>
          <h2 className="font-display text-xl font-display font-semibold tracking-tight text-slate-900 dark:text-white mt-1.5 tracking-tight">
            Clinical Database Connection Failure
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-5">
            The database cluster failed to respond within security limits. This may be due to missing connection parameters, or invalid RLS rules on auth.users schemas.
          </p>

          <div className="w-full bg-slate-50 dark:bg-slate-950/50 border border-slate-100 dark:border-slate-800 p-3.5 rounded-xl text-[10px] text-slate-500 font-mono text-left mt-4 leading-4 break-words">
            <div>TARGET: CareOS Production Cluster API</div>
            <div className="mt-1">REF: DB_TIMEOUT_ERR_SUB_8892_10</div>
            <div className="mt-1">STATUS: Disconnected</div>
          </div>

          <div className="flex gap-3 w-full mt-6">
            <button
              onClick={() => setActiveSimulation('none')}
              className="flex-grow bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold text-xs py-2.5 rounded-xl transition-colors cursor-pointer"
            >
              Back to Sandbox
            </button>
            <button
              onClick={() => {
                showToast('Re-initiating...', 'info');
                setActiveSimulation('none');
              }}
              className="flex-grow bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs py-2.5 rounded-xl transition-colors cursor-pointer"
            >
              Retry Connection
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (activeSimulation === 'not_found_404') {
    return (
      <div className="min-h-[500px] flex items-center justify-center p-6 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 animate-fade-in font-sans">
        <div className="w-full max-w-md text-center premium-card flex flex-col items-center">
          <div className="p-3 bg-brand-50 dark:bg-brand-950/40 text-brand-600 rounded-xl mb-4">
            <HelpCircle className="h-10 w-10" />
          </div>
          <span className="text-[10px] font-bold text-brand-600 dark:text-brand-400 font-mono uppercase tracking-widest leading-3">
            Route Code 404
          </span>
          <h2 className="font-display text-xl font-display font-semibold tracking-tight text-slate-900 dark:text-white mt-1.5 tracking-tight">
            Clinical Module Not Found
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-5">
            Today's goal is strictly to build the project foundation. This page (Patient records/Billing modules) is intentionally gated until Prompt 2.
          </p>

          <button
            onClick={() => setActiveSimulation('none')}
            className="w-full bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white font-semibold text-xs py-2.5 rounded-xl mt-6 transition-colors cursor-pointer"
          >
            Return to Core Panel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 animate-fade-in font-sans">
      
      {/* Dynamic Header with Premium switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-150 dark:border-slate-800 pb-5">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-display font-bold tracking-tight text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <Grid className="h-6 w-6 text-brand-600" />
            <span>{mode === 'branding' ? 'Brand Identity Hub' : 'UI Sandbox & Controls'}</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {mode === 'branding'
              ? 'Review CareOS premium logo specs, brand values, color palettes, and copywriting kits.'
              : 'Test platform response behavior. Review how loading screen spinners and custom errors render inside the app frame.'}
          </p>
        </div>

        <div className="bg-slate-100 dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800 flex gap-1 self-start sm:self-center">
          <button
            onClick={() => setMode('branding')}
            className={`px-5 py-2.5 rounded-lg text-xs font-bold tracking-tight transition-all cursor-pointer ${
              mode === 'branding'
                ? 'bg-white dark:bg-slate-800 text-brand-600 dark:text-brand-400 shadow-sm'
                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            Brand Identity Standard
          </button>
          <button
            onClick={() => setMode('sandbox')}
            className={`px-5 py-2.5 rounded-lg text-xs font-bold tracking-tight transition-all cursor-pointer ${
              mode === 'sandbox'
                ? 'bg-white dark:bg-slate-800 text-brand-600 dark:text-brand-400 shadow-sm'
                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            UI Sandbox Bench
          </button>
        </div>
      </div>

      {mode === 'branding' ? (
        <BrandIdentityView />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          
          {/* State triggers */}
          <div className="premium-card p-6 shadow-sm flex flex-col gap-6">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <Sparkles className="h-4.5 w-4.5 text-brand-600" />
              <h3 className="text-xs font-semibold text-slate-900 tracking-tight dark:text-white uppercase tracking-wider font-sans">
                Interactive Micro-States Test bench
              </h3>
            </div>
            <p className="text-xs text-slate-400 leading-4">
              Test platform response behavior. Review how loading screen spinners and custom errors render inside the app frame:
            </p>

            <div className="grid grid-cols-2 gap-3 mt-1">
              <button
                onClick={handleTriggerLoading}
                className="px-4 py-3 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/40 dark:hover:bg-slate-800/80 border border-slate-200 dark:border-slate-750 text-left rounded-xl transition-all flex flex-col gap-1 cursor-pointer"
              >
                <span className="text-xs font-bold text-slate-800 dark:text-slate-100 font-sans">Loading Spinner</span>
                <span className="text-[10px] text-slate-400 leading-3">Triggers secure patient decryption loading spinner overlay</span>
              </button>

              <button
                onClick={() => setActiveSimulation('error_500')}
                className="px-4 py-3 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/40 dark:hover:bg-slate-800/80 border border-slate-200 dark:border-slate-750 text-left rounded-xl transition-all flex flex-col gap-1 cursor-pointer"
              >
                <span className="text-xs font-bold text-slate-800 dark:text-slate-100 font-sans">500 Server Error</span>
                <span className="text-[10px] text-slate-400 leading-3">Test clinical error boundary UI page layout</span>
              </button>

              <button
                onClick={() => setActiveSimulation('not_found_404')}
                className="px-4 py-3 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/40 dark:hover:bg-slate-800/80 border border-slate-200 dark:border-slate-750 text-left rounded-xl transition-all flex flex-col gap-1 cursor-pointer"
              >
                <span className="text-xs font-bold text-slate-800 dark:text-slate-100 font-sans">404 Not Found</span>
                <span className="text-[10px] text-slate-400 leading-3">Test 404 Route Not Found screen layout</span>
              </button>
            </div>

            <div className="flex flex-col gap-2.5 mt-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">
                Alert Toasts testing triggers
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => triggerToast('success')}
                  className="bg-success-50 dark:bg-success-950/20 text-success-800 dark:text-success-300 border border-success-150 dark:border-success-900 text-[10px] font-bold px-5 py-2.5 rounded-lg flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle className="h-3.5 w-3.5 text-success-500" />
                  <span>Success Toast</span>
                </button>
                <button
                  onClick={() => triggerToast('warning')}
                  className="bg-warning-50 dark:bg-warning-950/20 text-warning-800 dark:text-warning-300 border border-warning-150 dark:border-warning-900 text-[10px] font-bold px-5 py-2.5 rounded-lg flex items-center gap-1.5 cursor-pointer"
                >
                  <AlertTriangle className="h-3.5 w-3.5 text-warning-500" />
                  <span>Warning Toast</span>
                </button>
                <button
                  onClick={() => triggerToast('error')}
                  className="bg-danger-50 dark:bg-danger-950/20 text-danger-800 dark:text-danger-300 border border-danger-150 dark:border-danger-900 text-[10px] font-bold px-5 py-2.5 rounded-lg flex items-center gap-1.5 cursor-pointer"
                >
                  <AlertOctagon className="h-3.5 w-3.5 text-danger-500" />
                  <span>Error Toast</span>
                </button>
                <button
                  onClick={() => triggerToast('info')}
                  className="bg-brand-50 dark:bg-brand-950/20 text-brand-800 dark:text-brand-300 border border-brand-150 dark:border-brand-900/60 text-[10px] font-bold px-5 py-2.5 rounded-lg flex items-center gap-1.5 cursor-pointer"
                >
                  <Info className="h-3.5 w-3.5 text-brand-500" />
                  <span>Info Toast</span>
                </button>
              </div>
            </div>
          </div>

          {/* Layout standards showcase */}
          <div className="premium-card p-6 shadow-sm flex flex-col gap-6">
            
            {/* Section: Buttons */}
            <div className="flex flex-col gap-3">
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider font-sans">
                CareOS Standard Buttons
              </h4>
              <div className="flex flex-wrap gap-3">
                <button className="bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold px-5 py-2.5 rounded-xl transition-colors cursor-pointer shadow-sm">
                  Primary Brand
                </button>
                <button className="bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700/60 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold px-5 py-2.5 rounded-xl transition-colors cursor-pointer shadow-sm">
                  Secondary Outline
                </button>
                <button className="bg-danger-50 hover:bg-danger-100 dark:bg-danger-950/40 dark:hover:bg-danger-900/30 border border-danger-100 dark:border-danger-900 text-danger-700 dark:text-danger-300 text-xs font-semibold px-5 py-2.5 rounded-xl transition-colors cursor-pointer shadow-sm">
                  Destructive Alert
                </button>
              </div>
            </div>

            {/* Section: Badges */}
            <div className="flex flex-col gap-3 border-t border-slate-100 dark:border-slate-800 pt-5">
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider font-sans">
                Operational Tags & Badges
              </h4>
              <div className="flex flex-wrap gap-2">
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded bg-brand-50 text-brand-700 dark:bg-brand-950/40 dark:text-brand-300">
                  ACTIVE PATIENT
                </span>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded bg-success-50 text-success-700 dark:bg-success-950/40 dark:text-success-300">
                  LAB COMPLETED
                </span>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded bg-warning-50 text-warning-700 dark:bg-warning-950/40 dark:text-warning-300 font-mono">
                  CLAIM SUBMITTED
                </span>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded bg-danger-50 text-danger-700 dark:bg-danger-950/40 dark:text-danger-300 uppercase font-mono">
                  CLAIM BOUNCED
                </span>
              </div>
            </div>

            {/* Section: Standard forms */}
            <div className="flex flex-col gap-3 border-t border-slate-100 dark:border-slate-800 pt-5">
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider font-sans">
                Form Elements Input Standard
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <span className="text-[10px] font-bold text-slate-500 font-sans">Patient Phone Number</span>
                  <input
                    type="text"
                    placeholder="+1 (512) 555-0199"
                    className="px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs placeholder-slate-400 focus:outline-none focus:border-brand-500 text-slate-800 dark:text-slate-100"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-danger-500 font-sans">Patient Email Address</span>
                    <span className="text-[9px] text-danger-400 font-mono">Invalid Format</span>
                  </div>
                  <input
                    type="text"
                    defaultValue="clark-invalid-email@"
                    className="px-3 py-2 bg-danger-50/20 dark:bg-danger-950/10 border border-danger-200 dark:border-danger-900 rounded-xl text-xs placeholder-slate-400 focus:outline-none text-danger-700 dark:text-danger-300"
                  />
                </div>
              </div>
            </div>

          </div>

        </div>
      )}
    </div>
  );
}
