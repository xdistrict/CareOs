import React, { useEffect } from 'react';
import { AlertTriangle, Settings, Database, Key } from 'lucide-react';

interface ConfigurationErrorProps {
  missingUrl: boolean;
  missingKey: boolean;
  invalidUrl: boolean;
  invalidKey: boolean;
}

export default function ConfigurationError({ missingUrl, missingKey, invalidUrl, invalidKey }: ConfigurationErrorProps) {
  const isProd = import.meta.env.MODE === 'production';
  
  useEffect(() => {
    // Log the configuration error only once
    console.error('[Configuration Error] Supabase environment variables are missing or invalid.');
  }, []);

  let issueType = 'Code Bug';
  if (missingUrl || missingKey) issueType = 'Missing Secrets';
  else if (invalidUrl) issueType = 'Invalid URL';
  else if (invalidKey) issueType = 'Invalid Anon Key';
  else if (!missingUrl && !missingKey) issueType = 'Wrong Secrets';

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-6 text-slate-800 dark:text-slate-100 font-sans">
      <div className="max-w-xl w-full premium-card overflow-hidden">
        <div className="bg-danger-500 p-6 flex flex-col items-center text-white text-center">
          <div className="h-16 w-16 bg-white/20 rounded-full flex items-center justify-center mb-4">
            <AlertTriangle className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-2xl font-display font-bold tracking-tight tracking-tight">System Configuration Required</h1>
          <p className="text-danger-100 mt-2 text-sm max-w-sm">
            CareOS cannot start because the core database connection is not configured.
          </p>
        </div>
        
        <div className="p-8">
          {isProd ? (
            <div className="space-y-4">
              <p className="text-slate-600 dark:text-slate-400">
                A configuration issue is preventing the application from starting. Please contact your system administrator to verify the environment variables.
              </p>
              <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
                <span className="font-semibold text-sm">Diagnostic Code:</span> <span className="font-mono text-xs ml-2 text-danger-600 dark:text-danger-400">{String(issueType || '').toUpperCase().replace(' ', '_')}</span>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="bg-warning-50 dark:bg-warning-900/20 border border-warning-200 dark:border-warning-800 p-4 rounded-xl flex gap-4">
                <Settings className="h-5 w-5 text-warning-600 dark:text-warning-400 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-warning-800 dark:text-warning-300 text-sm">Developer Instructions</h3>
                  <p className="text-warning-700 dark:text-warning-400 text-xs mt-1 leading-relaxed">
                    You are seeing this screen because you are running in development mode. You MUST configure your Supabase project credentials to continue.
                    <br/><br/>
                    <strong>AI Studio Users:</strong> Open the Settings menu (gear icon) and add these to the Secrets panel.
                    <br/>
                    <strong>Netlify / Vercel:</strong> Add these to your project's environment variables dashboard.
                    <br/>
                    <strong>Local Environment:</strong> Add these to your <code className="font-mono bg-warning-100 dark:bg-warning-800/50 px-1 rounded">.env</code> file.
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold mb-3">Required Secrets Check</h3>
                <div className="space-y-3">
                  <div className={`p-4 border rounded-xl flex items-center justify-between ${missingUrl || invalidUrl ? 'bg-danger-50 dark:bg-danger-900/10 border-danger-200 dark:border-danger-800' : 'bg-success-50 dark:bg-success-900/10 border-success-200 dark:border-success-800'}`}>
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${missingUrl || invalidUrl ? 'bg-danger-100 dark:bg-danger-800/50 text-danger-600 dark:text-danger-400' : 'bg-success-100 dark:bg-success-800/50 text-success-600 dark:text-success-400'}`}>
                        <Database className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="font-mono text-sm font-medium">VITE_SUPABASE_URL</div>
                        <div className={`text-xs mt-0.5 ${missingUrl || invalidUrl ? 'text-danger-600 dark:text-danger-400' : 'text-success-600 dark:text-success-400'}`}>
                          {missingUrl ? 'Missing variable' : invalidUrl ? 'Invalid URL format' : 'Configured'}
                        </div>
                      </div>
                    </div>
                    {missingUrl || invalidUrl ? <span className="text-xs font-bold text-danger-600 dark:text-danger-400 uppercase tracking-wider">Failed</span> : <span className="text-xs font-bold text-success-600 dark:text-success-400 uppercase tracking-wider">OK</span>}
                  </div>

                  <div className={`p-4 border rounded-xl flex items-center justify-between ${missingKey || invalidKey ? 'bg-danger-50 dark:bg-danger-900/10 border-danger-200 dark:border-danger-800' : 'bg-success-50 dark:bg-success-900/10 border-success-200 dark:border-success-800'}`}>
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${missingKey || invalidKey ? 'bg-danger-100 dark:bg-danger-800/50 text-danger-600 dark:text-danger-400' : 'bg-success-100 dark:bg-success-800/50 text-success-600 dark:text-success-400'}`}>
                        <Key className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="font-mono text-sm font-medium">VITE_SUPABASE_ANON_KEY</div>
                        <div className={`text-xs mt-0.5 ${missingKey || invalidKey ? 'text-danger-600 dark:text-danger-400' : 'text-success-600 dark:text-success-400'}`}>
                          {missingKey ? 'Missing variable' : invalidKey ? 'Invalid key format' : 'Configured'}
                        </div>
                      </div>
                    </div>
                    {missingKey || invalidKey ? <span className="text-xs font-bold text-danger-600 dark:text-danger-400 uppercase tracking-wider">Failed</span> : <span className="text-xs font-bold text-success-600 dark:text-success-400 uppercase tracking-wider">OK</span>}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
