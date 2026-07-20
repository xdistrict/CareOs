const fs = require('fs');

const code = `import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { CareOSLogo, CareOSSymbol } from './Logo';
import { Mail, Lock, Eye, EyeOff, User, ChevronRight, ArrowLeft, ShieldCheck } from 'lucide-react';
import { UserRole } from '../types';
import { motion, AnimatePresence } from 'framer-motion';

export default function AuthView() {
  const { login, signup, resetPassword } = useAuth();
  
  const [authMode, setAuthMode] = useState<'signin' | 'signup' | 'forgot' | 'reset'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('Clinic Owner');
  
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      if (authMode === 'signin') {
        const result = await login(email, password);
        if (result && !result.success) {
          setErrorMsg(result.error || 'Invalid credentials');
        }
      } else if (authMode === 'signup') {
        if (password.length < 6) {
          throw new Error('Password must be at least 6 characters.');
        }
        if (!name.trim()) {
          throw new Error('Please enter your full name.');
        }
        
        const result = await signup(email, password, name, role);
        if (result && !result.success) {
           setErrorMsg(result.error || 'Failed to create account');
        }
      } else if (authMode === 'forgot') {
        await resetPassword(email);
        setSuccessMsg('If this email is registered, a reset link has been sent.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Authentication error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4 sm:p-8 relative overflow-hidden">
      
      {/* Background gradients */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-brand-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-teal-500/10 blur-[120px] pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md"
      >
        <div className="flex flex-col items-center justify-center mb-8">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1, duration: 0.5, type: 'spring' }}
            className="w-16 h-16 bg-white dark:bg-slate-900 rounded-2xl shadow-premium dark:shadow-premium-dark flex items-center justify-center mb-4 border border-slate-100 dark:border-slate-800"
          >
            <CareOSSymbol className="h-8 w-8 text-brand-600" />
          </motion.div>
          <h1 className="text-3xl font-display font-bold text-slate-900 dark:text-white tracking-tight">Care<span className="text-brand-600">OS</span></h1>
          <p className="text-sm text-slate-500 font-medium mt-1">Enterprise Healthcare Platform</p>
        </div>

        <div className="premium-card p-6 sm:p-8 backdrop-blur-xl bg-white/80 dark:bg-slate-900/80">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white font-display">
              {authMode === 'signin' && 'Sign in to workspace'}
              {authMode === 'signup' && 'Create your practice'}
              {authMode === 'forgot' && 'Reset your password'}
            </h2>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
              {authMode === 'signin' && 'Enter your credentials to securely access your clinical workspace and patient records.'}
              {authMode === 'signup' && 'Set up a new healthcare workspace with enterprise-grade security and HIPAA compliance.'}
              {authMode === 'forgot' && 'Enter your email address and we will send you a secure link to reset your password.'}
            </p>
          </div>

          <AnimatePresence mode="wait">
            {errorMsg && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-6 p-3 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 rounded-xl flex items-start gap-2.5"
              >
                <div className="mt-0.5 w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
                <p className="text-xs font-medium text-rose-700 dark:text-rose-400">{errorMsg}</p>
              </motion.div>
            )}
            
            {successMsg && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-6 p-3 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 rounded-xl flex items-start gap-2.5"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">{successMsg}</p>
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="space-y-4">
            
            {authMode === 'signup' && (
              <div className="relative group">
                <input
                  type="text"
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="peer w-full px-4 pt-6 pb-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm text-slate-900 dark:text-white outline-none transition-all focus:border-brand-500 focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-brand-500/10"
                  placeholder=" "
                  required
                />
                <label htmlFor="name" className="absolute left-4 top-4 text-xs font-medium text-slate-400 transition-all peer-focus:-translate-y-2 peer-focus:text-[10px] peer-focus:text-brand-500 peer-[:not(:placeholder-shown)]:-translate-y-2 peer-[:not(:placeholder-shown)]:text-[10px] pointer-events-none">
                  Full Name
                </label>
                <User className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              </div>
            )}

            <div className="relative group">
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="peer w-full px-4 pt-6 pb-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm text-slate-900 dark:text-white outline-none transition-all focus:border-brand-500 focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-brand-500/10"
                placeholder=" "
                required
              />
              <label htmlFor="email" className="absolute left-4 top-4 text-xs font-medium text-slate-400 transition-all peer-focus:-translate-y-2 peer-focus:text-[10px] peer-focus:text-brand-500 peer-[:not(:placeholder-shown)]:-translate-y-2 peer-[:not(:placeholder-shown)]:text-[10px] pointer-events-none">
                Email Address
              </label>
              <Mail className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            </div>

            {authMode !== 'forgot' && (
              <div className="relative group">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="peer w-full px-4 pt-6 pb-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm text-slate-900 dark:text-white outline-none transition-all focus:border-brand-500 focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-brand-500/10 pr-10"
                  placeholder=" "
                  required
                />
                <label htmlFor="password" className="absolute left-4 top-4 text-xs font-medium text-slate-400 transition-all peer-focus:-translate-y-2 peer-focus:text-[10px] peer-focus:text-brand-500 peer-[:not(:placeholder-shown)]:-translate-y-2 peer-[:not(:placeholder-shown)]:text-[10px] pointer-events-none">
                  Security Passkey
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 rounded-lg focus:outline-none focus:bg-slate-100 dark:focus:bg-slate-800 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            )}

            {authMode === 'signup' && (
              <div className="relative group">
                <select
                  id="role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="peer w-full px-4 pt-6 pb-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm text-slate-900 dark:text-white outline-none transition-all focus:border-brand-500 focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-brand-500/10 appearance-none"
                  required
                >
                  <option value="Clinic Owner">Clinic Owner (Admin)</option>
                  <option value="Doctor">Clinical Specialist</option>
                  <option value="Receptionist">Front Desk</option>
                  <option value="Assistant">Nurse</option>
                  <option value="Lab Technician">Lab Technician</option>
                  <option value="Accountant">Accountant</option>
                </select>
                <label htmlFor="role" className="absolute left-4 top-2 text-[10px] font-medium text-brand-500 pointer-events-none">
                  Assigned Practice Role
                </label>
                <ChevronRight className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 rotate-90" />
              </div>
            )}

            {authMode === 'signin' && (
              <div className="flex justify-between items-center mt-2 px-1">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <div className="relative flex items-center justify-center w-4 h-4 rounded border border-slate-300 dark:border-slate-700 group-hover:border-brand-500 transition-colors">
                    <input type="checkbox" className="absolute opacity-0 w-full h-full cursor-pointer peer" />
                    <Check className="w-3 h-3 text-brand-600 opacity-0 peer-checked:opacity-100 transition-opacity" />
                  </div>
                  <span className="text-xs text-slate-500 group-hover:text-slate-700 dark:group-hover:text-slate-300 transition-colors">Remember me</span>
                </label>
                <button
                  type="button"
                  onClick={() => setAuthMode('forgot')}
                  className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline"
                >
                  Forgot passkey?
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full premium-button btn-primary py-3 mt-6 flex justify-center items-center gap-2 relative overflow-hidden group"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span className="font-semibold relative z-10 text-white">
                    {authMode === 'signin' && 'Sign in securely'}
                    {authMode === 'signup' && 'Create workspace'}
                    {authMode === 'forgot' && 'Send reset link'}
                  </span>
                  <ArrowLeft className="w-4 h-4 text-white rotate-180 relative z-10 transition-transform group-hover:translate-x-1" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 text-center border-t border-slate-100 dark:border-slate-800 pt-6">
            {authMode === 'signin' ? (
              <p className="text-xs text-slate-500">
                New to CareOS?{' '}
                <button onClick={() => setAuthMode('signup')} className="font-semibold text-slate-900 dark:text-white hover:text-brand-600 dark:hover:text-brand-400 transition-colors">
                  Set up a new practice
                </button>
              </p>
            ) : authMode === 'signup' ? (
              <p className="text-xs text-slate-500">
                Already have a workspace?{' '}
                <button onClick={() => setAuthMode('signin')} className="font-semibold text-slate-900 dark:text-white hover:text-brand-600 dark:hover:text-brand-400 transition-colors">
                  Sign in
                </button>
              </p>
            ) : (
              <button onClick={() => setAuthMode('signin')} className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors flex items-center justify-center gap-1 mx-auto">
                <ArrowLeft className="w-3.5 h-3.5" /> Return to sign in
              </button>
            )}
          </div>
        </div>

        <p className="text-center text-[10px] text-slate-400 mt-6 px-4">
          By authenticating, you agree to our Terms of Service and HIPAA Privacy guidelines.
        </p>
      </motion.div>
    </div>
  );
}
`

fs.writeFileSync('src/components/AuthView.tsx', code);
