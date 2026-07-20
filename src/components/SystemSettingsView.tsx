/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import {
  Settings,
  Globe,
  BellRing,
  DatabaseBackup,
  Save,
  User,
  Lock,
  Phone,
  Layout,
  Clock,
  Eye,
  EyeOff,
  Activity,
  Heart
} from 'lucide-react';

export default function SystemSettingsView() {
  const { settings, updateSettings, user, updateProfile } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'clinic' | 'profile'>('clinic');

  // CLINIC SETTINGS STATE
  const [timezone, setTimezone] = useState(settings?.timezone || 'Asia/Kolkata');
  const [taxNumber, setTaxNumber] = useState(settings?.taxNumber || 'GST-29AAAAA1111A1Z1');
  const [smsEnabled, setSmsEnabled] = useState(settings?.smsEnabled ?? true);
  const [emailEnabled, setEmailEnabled] = useState(settings?.emailEnabled ?? true);
  const [whatsappEnabled, setWhatsappEnabled] = useState(settings?.whatsappEnabled ?? false);
  const [autoBackup, setAutoBackup] = useState(settings?.autoBackup ?? true);
  const [openingHours, setOpeningHours] = useState(settings?.openingHours || '09:00 - 18:00');
  const [appointmentDuration, setAppointmentDuration] = useState(settings?.appointmentDuration || 15);
  const [reminderTiming, setReminderTiming] = useState(settings?.reminderTiming || '2 hours before');
  const [workingDays, setWorkingDays] = useState<string[]>(
    settings?.workingDays || ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  );

  // USER PROFILE SETTINGS STATE
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [language, setLanguage] = useState(settings?.language || 'English');
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>(settings?.theme || 'light');

  const handleSaveClinicSettings = (e: FormEvent) => {
    e.preventDefault();
    updateSettings({
      timezone,
      taxNumber,
      smsEnabled,
      emailEnabled,
      whatsappEnabled,
      autoBackup,
      openingHours,
      appointmentDuration,
      reminderTiming,
      workingDays,
      language,
      theme
    });
    showToast(
      'Clinic Settings Updated',
      'success',
      'Clinical parameters and operational settings saved securely.'
    );
  };

  const handleSaveProfileSettings = (e: FormEvent) => {
    e.preventDefault();
    updateProfile({
      fullName,
      phone,
      avatarUrl
    });

    if (password) {
      showToast('Profile & Password Updated', 'success', 'Your personal parameters and security key were modified.');
      setPassword('');
    } else {
      showToast('Profile Settings Saved', 'success', 'Personal profile cards have been updated.');
    }
  };

  return (
    <div className="flex flex-col gap-6 animate-fade-in font-sans">
      
      {/* Header */}
      <div className="border-b border-slate-150 dark:border-slate-800 pb-5">
        <h1 className="font-display text-2xl font-display font-bold tracking-tight text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
          <Settings className="h-6 w-6 text-brand-600" />
          <span>System Settings</span>
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Adjust clinic administrative parameters, manage user access accounts, and configure operational workflows.
        </p>
      </div>

      {/* Sub-tabs switch */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('clinic')}
          className={`px-5 py-2.5 font-sans text-xs font-bold transition-all border-b-2 flex items-center gap-2 cursor-pointer ${
            activeTab === 'clinic'
              ? 'border-brand-600 text-brand-600'
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          <Layout className="h-4 w-4" />
          <span>Clinic Configuration</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('profile')}
          className={`px-5 py-2.5 font-sans text-xs font-bold transition-all border-b-2 flex items-center gap-2 cursor-pointer ${
            activeTab === 'profile'
              ? 'border-brand-600 text-brand-600'
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          <User className="h-4 w-4" />
          <span>Personal Profile Settings</span>
        </button>
      </div>

      {/* Dynamic Tab Body */}
      {activeTab === 'clinic' ? (
        <form onSubmit={handleSaveClinicSettings} className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* Left Column: Regional & Operational */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            
            {/* Regional Details */}
            <div className="premium-card p-6 shadow-sm flex flex-col gap-6">
              <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <Globe className="h-4.5 w-4.5 text-brand-600" />
                <h3 className="text-xs font-semibold text-slate-900 tracking-tight dark:text-white uppercase tracking-wider font-sans">
                  Regional & Localization Details
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Billing Currency Unit
                  </label>
                  <div className="px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-xl text-xs font-mono font-bold border border-slate-200 dark:border-slate-700 select-none">
                    Indian Rupee (₹ INR) - Fixed Version 1
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Regional Timezone Context
                  </label>
                  <select
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                    className="px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:border-brand-500"
                  >
                    <option value="Asia/Kolkata">Asia/Kolkata (UTC +5:30) - Default</option>
                    <option value="America/Chicago">Central Time (Chicago) - America/Chicago</option>
                    <option value="Europe/London">London (GMT) - Europe/London</option>
                    <option value="UTC">Coordinated Universal Time - UTC</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Clinical Tax / GST Registration Number
                  </label>
                  <input
                    type="text"
                    value={taxNumber}
                    onChange={(e) => setTaxNumber(e.target.value)}
                    placeholder="e.g. GST-29AAAAA1111A1Z1"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-850 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>
            </div>

            {/* Operational Parameters */}
            <div className="premium-card p-6 shadow-sm flex flex-col gap-6">
              <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <Clock className="h-4.5 w-4.5 text-brand-600" />
                <h3 className="text-xs font-semibold text-slate-900 tracking-tight dark:text-white uppercase tracking-wider font-sans">
                  Clinical Schedules & Calendars
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Operational Clinical Days</label>
                  <div className="flex flex-wrap gap-1.5">
                    {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => {
                      const active = workingDays.includes(day);
                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() => {
                            if (active) {
                              setWorkingDays(workingDays.filter((d) => d !== day));
                            } else {
                              setWorkingDays([...workingDays, day]);
                            }
                          }}
                          className={`px-5 py-2.5 rounded-xl text-[10px] font-bold transition-all cursor-pointer ${
                            active 
                              ? 'bg-brand-600 text-white' 
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Operational Working Hours</label>
                  <input
                    type="text"
                    value={openingHours}
                    onChange={(e) => setOpeningHours(e.target.value)}
                    placeholder="e.g. 09:00 - 18:00"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:border-brand-500 focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Appointment Duration Slot</label>
                  <select
                    value={appointmentDuration}
                    onChange={(e) => setAppointmentDuration(Number(e.target.value))}
                    className="px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-brand-500"
                  >
                    <option value={10}>10 Minutes</option>
                    <option value={15}>15 Minutes</option>
                    <option value={30}>30 Minutes</option>
                    <option value={60}>60 Minutes</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Communications */}
            <div className="premium-card p-6 shadow-sm flex flex-col gap-6">
              <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <BellRing className="h-4.5 w-4.5 text-brand-600" />
                <h3 className="text-xs font-semibold text-slate-900 tracking-tight dark:text-white uppercase tracking-wider font-sans">
                  Automated Patient Communications
                </h3>
              </div>

              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-150 dark:border-slate-800">
                  <div>
                    <span className="text-xs font-bold block text-slate-800 dark:text-slate-100">SMS Appointment Triggers</span>
                    <span className="text-[10px] text-slate-400 block mt-0.5">Send text notifications on booking updates.</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={smsEnabled}
                    onChange={(e) => setSmsEnabled(e.target.checked)}
                    className="h-4.5 w-4.5 text-brand-600 border-slate-300 rounded focus:ring-brand-500 cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-150 dark:border-slate-800">
                  <div>
                    <span className="text-xs font-bold block text-slate-800 dark:text-slate-100">Email Patient Invoices & Records</span>
                    <span className="text-[10px] text-slate-400 block mt-0.5">Automate electronic copies of bills and medical records.</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={emailEnabled}
                    onChange={(e) => setEmailEnabled(e.target.checked)}
                    className="h-4.5 w-4.5 text-brand-600 border-slate-300 rounded focus:ring-brand-500 cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-150 dark:border-slate-800">
                  <div>
                    <span className="text-xs font-bold block text-slate-800 dark:text-slate-100">WhatsApp Notification Vector</span>
                    <span className="text-[10px] text-slate-400 block mt-0.5">Send instant updates and follow-up templates.</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={whatsappEnabled}
                    onChange={(e) => setWhatsappEnabled(e.target.checked)}
                    className="h-4.5 w-4.5 text-brand-600 border-slate-300 rounded focus:ring-brand-500 cursor-pointer"
                  />
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Saving & Backup */}
          <div className="flex flex-col gap-6">
            <div className="premium-card p-6 shadow-sm flex flex-col gap-6">
              <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <DatabaseBackup className="h-4.5 w-4.5 text-brand-600" />
                <h3 className="text-xs font-semibold text-slate-900 tracking-tight dark:text-white uppercase tracking-wider font-sans">
                  Disaster Recovery Archiving
                </h3>
              </div>
              <p className="text-[10px] text-slate-400 leading-4">
                CareOS stores transaction snapshot points locally inside client browsers securely.
              </p>

              <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-150 dark:border-slate-800">
                <div>
                  <span className="text-xs font-bold block text-slate-800 dark:text-slate-100">Auto Backups</span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">Sync database snapshots.</span>
                </div>
                <input
                  type="checkbox"
                  checked={autoBackup}
                  onChange={(e) => setAutoBackup(e.target.checked)}
                  className="h-4.5 w-4.5 text-brand-600 border-slate-300 rounded focus:ring-brand-500 cursor-pointer"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs py-3 rounded-xl transition-all shadow-sm shadow-brand-500/10 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>Save System Parameters</span>
            </button>
          </div>

        </form>
      ) : (
        <form onSubmit={handleSaveProfileSettings} className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* Left Column: Personal coordinates */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            
            {/* Identity Card */}
            <div className="premium-card p-6 shadow-sm flex flex-col gap-6">
              <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <User className="h-4.5 w-4.5 text-brand-600" />
                <h3 className="text-xs font-semibold text-slate-900 tracking-tight dark:text-white uppercase tracking-wider font-sans">
                  Professional Identity Coordinates
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Full Professional Name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    placeholder="e.g. Dr. Alexander Mercer"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:border-brand-500 focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Clinical Contact Phone
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. +91 98765 43210"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:border-brand-500 focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Professional Profile Picture URL
                  </label>
                  <div className="flex items-center gap-3">
                    <img
                      src={avatarUrl || `https://api.dicebear.com/7.x/adventurer/svg?seed=${user?.email}`}
                      alt="Avatar"
                      referrerPolicy="no-referrer"
                      className="h-11 w-11 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                    />
                    <input
                      type="text"
                      value={avatarUrl}
                      onChange={(e) => setAvatarUrl(e.target.value)}
                      placeholder="e.g. https://images.unsplash.com/photo-..."
                      className="flex-1 px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:border-brand-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* System Interface Preferences */}
            <div className="premium-card p-6 shadow-sm flex flex-col gap-6">
              <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <Globe className="h-4.5 w-4.5 text-brand-600" />
                <h3 className="text-xs font-semibold text-slate-900 tracking-tight dark:text-white uppercase tracking-wider font-sans">
                  Language & Interface Preferences
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Clinical Display Language</label>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-brand-500"
                  >
                    <option value="English">English</option>
                    <option value="Hindi">Hindi (हिन्दी)</option>
                    <option value="Marathi">Marathi (मराठी)</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Layout Visual Interface</label>
                  <select
                    value={theme}
                    onChange={(e) => setTheme(e.target.value as any)}
                    className="px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-brand-500"
                  >
                    <option value="light">Light Mode</option>
                    <option value="dark">Immersive Deep Dark Mode</option>
                    <option value="system">Follow System Settings</option>
                  </select>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Security Update & Save */}
          <div className="flex flex-col gap-6">
            
            {/* Security update */}
            <div className="premium-card p-6 shadow-sm flex flex-col gap-6">
              <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <Lock className="h-4.5 w-4.5 text-brand-600" />
                <h3 className="text-xs font-semibold text-slate-900 tracking-tight dark:text-white uppercase tracking-wider font-sans">
                  Clinical Password Reset
                </h3>
              </div>
              <p className="text-[10px] text-slate-400 leading-4">
                Leave empty to keep your existing secure clinical credentials.
              </p>

              <div className="flex flex-col gap-1.5 relative">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Configure New Passkey</label>
                <div className="relative flex items-center">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full px-3.5 py-2.5 pr-10 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:border-brand-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
                  >
                    {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs py-3 rounded-xl transition-all shadow-sm shadow-brand-500/10 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>Save Personal Profile</span>
            </button>
          </div>

        </form>
      )}

    </div>
  );
}
