/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Copy, Check, Home } from 'lucide-react';
import { CareOSLogo } from './Logo';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  copied: boolean;
}

export default class ErrorBoundary extends React.Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
    copied: false
  };

  public static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('CareOS Uncaught Error caught by Boundary:', error, errorInfo);
    this.setState({ errorInfo });
    
    // In production, you would report this to a logging service (e.g., Sentry, LogRocket, GCP Cloud Logging)
    try {
      const logs = JSON.parse(localStorage.getItem('careos_error_logs') || '[]');
      logs.unshift({
        timestamp: new Date().toISOString(),
        message: error.message,
        stack: error.stack,
        componentStack: errorInfo.componentStack
      });
      localStorage.setItem('careos_error_logs', JSON.stringify(logs.slice(0, 50)));
    } catch (e) {
      console.warn('Failed to persist error diagnostics locally:', e);
    }
  }

  private handleReset = () => {
    // Clear potentially corrupted local state flags but keep credentials
    try {
      sessionStorage.removeItem('careos_active_tab');
    } catch (e) {}
    this.setState({ hasError: false, error: null, errorInfo: null, copied: false });
    window.location.reload();
  };

  private copyToClipboard = () => {
    const { error, errorInfo } = this.state;
    if (!error) return;

    const diagnosticText = `CareOS Production Error Diagnostic Log
====================================
Timestamp: ${new Date().toISOString()}
Message: ${error.message}
Stack Trace:
${error.stack || 'No Stack Trace'}
Component Stack:
${errorInfo?.componentStack || 'No Component Stack'}`;

    navigator.clipboard.writeText(diagnosticText).then(() => {
      this.setState({ copied: true });
      setTimeout(() => this.setState({ copied: false }), 3000);
    });
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4 font-sans text-slate-800 dark:text-slate-100 transition-colors duration-150">
          <div className="max-w-xl w-full premium-card overflow-hidden p-6 md:p-8">
            <div className="flex flex-col items-center text-center">
              {/* Authorized Logo */}
              <div className="mb-6">
                <div className="block dark:hidden">
                  <CareOSLogo colorTheme="light" className="w-32 h-auto" />
                </div>
                <div className="hidden dark:block">
                  <CareOSLogo colorTheme="dark" className="w-32 h-auto" />
                </div>
              </div>

              <div className="h-16 w-16 rounded-xl bg-danger-50 dark:bg-danger-950/30 flex items-center justify-center text-danger-600 dark:text-danger-400 mb-6 border border-danger-100 dark:border-danger-900/30 shadow-sm animate-pulse">
                <AlertTriangle className="h-8 w-8" />
              </div>
              
              <h1 className="text-xl md:text-2xl font-display font-bold tracking-tight font-sans tracking-tight text-slate-900 dark:text-white">
                Something didn't load quite right
              </h1>
              <p className="mt-3 text-sm text-slate-500 dark:text-slate-400 max-w-md">
                CareOS encountered an unexpected runtime exception. Our database and session state are active and protected, but the current UI crashed.
              </p>
            </div>

            <div className="mt-6 bg-slate-50 dark:bg-slate-950/60 rounded-xl border border-slate-150 dark:border-slate-800 p-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 font-mono">
                  Diagnostics (Error Ref: CRC-500)
                </span>
                <button
                  onClick={this.copyToClipboard}
                  className="flex items-center gap-1.5 px-2 py-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-850 rounded-md transition-colors cursor-pointer"
                  title="Copy Diagnostics Report"
                >
                  {this.state.copied ? (
                    <>
                      <Check className="h-3 w-3 text-success-600 dark:text-success-400" />
                      <span className="text-success-600 dark:text-success-400 text-[11px]">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span className="text-[11px]">Copy Logs</span>
                    </>
                  )}
                </button>
              </div>
              <p className="text-xs font-mono font-medium text-danger-600 dark:text-danger-400 break-words max-h-24 overflow-y-auto bg-danger-50/50 dark:bg-danger-950/10 p-2.5 rounded border border-danger-100/30 dark:border-danger-900/10">
                {this.state.error?.toString() || 'Unknown Runtime Exception'}
              </p>
              {this.state.errorInfo?.componentStack && (
                <details className="mt-2 group">
                  <summary className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 hover:text-slate-600 cursor-pointer select-none outline-none">
                    View Component Stack Trace
                  </summary>
                  <pre className="mt-2 text-[10px] font-mono text-slate-400 dark:text-slate-500 overflow-x-auto max-h-40 whitespace-pre bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2 rounded">
                    {this.state.errorInfo.componentStack}
                  </pre>
                </details>
              )}
            </div>

            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <button
                onClick={this.handleReset}
                className="flex-1 flex items-center justify-center gap-2 px-5 py-2.5.5 bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm rounded-xl cursor-pointer transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
              >
                <RefreshCw className="h-4 w-4 animate-spin-hover" />
                Reload Application
              </button>
              <button
                onClick={() => {
                  try {
                    sessionStorage.clear();
                    localStorage.removeItem('careos_auth_user');
                  } catch (e) {}
                  window.location.href = '/';
                }}
                className="flex-1 flex items-center justify-center gap-2 px-5 py-2.5.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 font-semibold text-sm rounded-xl cursor-pointer transition-colors focus:outline-none border border-slate-200 dark:border-slate-700"
              >
                <Home className="h-4 w-4" />
                Return to Login
              </button>
            </div>
            
            <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-850 text-center">
              <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
                CareOS Cloud Security Shield • Encrypted EHR Pipeline (HIPAA Configured)
              </p>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
