/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, FormEvent } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { UserRole, Clinic, ClinicSettings } from '../types';
import { CareOSLogo } from './Logo';
import {
  Building,
  Check,
  ChevronRight,
  ChevronLeft,
  Mail,
  User,
  Phone,
  Layers,
  Sparkles,
  ClipboardList,
  Clock,
  Globe,
  Smile,
  Activity,
  HeartPulse,
  Copy,
  Plus,
  Send,
  RefreshCw,
  Eye,
  Settings
} from 'lucide-react';

const SPECIALTY_MODULES_MAP: Record<string, string[]> = {
  'Dental Clinic': ['Dental Chart', 'Treatment Planner', 'Tooth History', 'X-rays'],
  'General Physician': ['Vitals', 'Clinical Notes', 'Prescriptions', 'Follow-ups'],
  'Pathology Laboratory': ['Sample Collection', 'Lab Reports', 'Test Orders', 'Barcode Ready Architecture'],
  'Physiotherapy Clinic': ['Exercise Plans', 'Session Tracking', 'Progress Notes'],
  'Diagnostic Center': ['Imaging', 'Reports', 'Patient History'],
  'Eye Clinic': ['Refraction Chart', 'Ophthalmoscopy Record', 'Vision Tracking', 'Prescriptions'],
  'ENT Clinic': ['Audiometry Logs', 'Otoscopy Notes', 'Vitals', 'Prescriptions'],
  'Orthopedic Clinic': ['Joint Mobility Logs', 'Imaging Orders', 'Treatment Plans', 'Vitals'],
  'Cardiology Clinic': ['ECG Analysis', 'Vitals Tracker', 'Clinical Notes', 'Follow-ups'],
  'Neurology Clinic': ['Reflex Logs', 'Nerve Charts', 'Clinical Notes', 'Follow-ups'],
  'Psychiatry Clinic': ['Mental Status Exam', 'Session Tracking', 'Clinical Notes', 'Prescriptions'],
  'Pediatric Clinic': ['Growth Percentiles', 'Immunization Charts', 'Vitals', 'Prescriptions'],
  'Gynecology Clinic': ['Obstetrics Grid', 'Ultrasound Reports', 'Follow-ups', 'Clinical Notes'],
  'Dermatology Clinic': ['Lesion Analytics', 'Skin Photo Log', 'Treatment Plans', 'Prescriptions'],
  'Multi-Specialty Clinic': ['Vitals', 'Clinical Notes', 'Prescriptions', 'Follow-ups', 'Lab Reports'],
  'Other': ['Vitals', 'Clinical Notes', 'Prescriptions', 'Follow-ups']
};

export default function PracticeSetupWizard() {
  const { user, completeOnboarding, inviteStaffMember, invitedStaff, resendInvitation } = useAuth();
  const { showToast } = useToast();

  const [step, setStep] = useState(1);

  // STEP 1 State: Practice Info
  const [practiceName, setPracticeName] = useState('');
  const [practiceLogo, setPracticeLogo] = useState('https://images.unsplash.com/photo-1516549655169-df83a0774514?q=80&w=200&auto=format&fit=crop');
  const [ownerName, setOwnerName] = useState(user?.fullName || '');
  const [mobileNumber, setMobileNumber] = useState('');
  const [practiceEmail, setPracticeEmail] = useState(user?.email || '');
  const [regNumber, setRegNumber] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [address, setAddress] = useState('');
  const [area, setArea] = useState('');
  const [city, setCity] = useState('');
  const [district, setDistrict] = useState('');
  const [stateName, setStateName] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [timezone, setTimezone] = useState('Asia/Kolkata');

  // STEP 2 State: Specialty Selector & Smart Modules
  const [specialty, setSpecialty] = useState<string>('General Physician');
  const [selectedModules, setSelectedModules] = useState<string[]>(SPECIALTY_MODULES_MAP['General Physician']);

  // STEP 3 State: Invite staff form
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<UserRole>('Doctor');

  // STEP 4 State: Preferences
  const [workingDays, setWorkingDays] = useState<string[]>(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']);
  const [openingHours, setOpeningHours] = useState('09:00 - 18:00');
  const [appointmentDuration, setAppointmentDuration] = useState(15);
  const [language, setLanguage] = useState('English');
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('light');
  const [smsEnabled, setSmsEnabled] = useState(true);
  const [emailEnabled, setEmailEnabled] = useState(true);
  const [pushEnabled, setPushEnabled] = useState(true);
  const [reminderTiming, setReminderTiming] = useState('2 hours before');

  // Auto-Save Draft: Save state to localStorage after changes
  useEffect(() => {
    const draft = localStorage.getItem('careos-setup-wizard-draft');
    if (draft) {
      try {
        const data = JSON.parse(draft);
        if (data.practiceName) setPracticeName(data.practiceName);
        if (data.practiceLogo) setPracticeLogo(data.practiceLogo);
        if (data.ownerName) setOwnerName(data.ownerName);
        if (data.mobileNumber) setMobileNumber(data.mobileNumber);
        if (data.practiceEmail) setPracticeEmail(data.practiceEmail);
        if (data.regNumber) setRegNumber(data.regNumber);
        if (data.gstNumber) setGstNumber(data.gstNumber);
        if (data.address) setAddress(data.address);
        if (data.area) setArea(data.area);
        if (data.city) setCity(data.city);
        if (data.district) setDistrict(data.district);
        if (data.stateName) setStateName(data.stateName);
        if (data.pinCode) setPinCode(data.pinCode);
        if (data.timezone) setTimezone(data.timezone);
        if (data.specialty) {
          setSpecialty(data.specialty);
          setSelectedModules(SPECIALTY_MODULES_MAP[data.specialty] || []);
        }
        if (data.workingDays) setWorkingDays(data.workingDays);
        if (data.openingHours) setOpeningHours(data.openingHours);
        if (data.appointmentDuration) setAppointmentDuration(data.appointmentDuration);
        if (data.language) setLanguage(data.language);
        if (data.theme) setTheme(data.theme);
        if (data.smsEnabled !== undefined) setSmsEnabled(data.smsEnabled);
        if (data.emailEnabled !== undefined) setEmailEnabled(data.emailEnabled);
        if (data.pushEnabled !== undefined) setPushEnabled(data.pushEnabled);
        if (data.reminderTiming) setReminderTiming(data.reminderTiming);
        if (data.step) setStep(data.step);
      } catch (e) {
        console.error('Failed to parse setup draft state.', e);
      }
    }
  }, []);

  // Save draft utility
  const saveProgressDraft = (nextStep?: number) => {
    const currentStep = nextStep ?? step;
    const draftData = {
      practiceName,
      practiceLogo,
      ownerName,
      mobileNumber,
      practiceEmail,
      regNumber,
      gstNumber,
      address,
      area,
      city,
      district,
      stateName,
      pinCode,
      timezone,
      specialty,
      workingDays,
      openingHours,
      appointmentDuration,
      language,
      theme,
      smsEnabled,
      emailEnabled,
      pushEnabled,
      reminderTiming,
      step: currentStep
    };
    localStorage.setItem('careos-setup-wizard-draft', JSON.stringify(draftData));
  };

  // Keep draft in sync with step changes
  const handleNextStep = () => {
    // Validate Current Step
    if (step === 1) {
      if (!practiceName || !ownerName || !mobileNumber || !regNumber || !address || !city || !stateName || !pinCode) {
        showToast('Required Fields Missing', 'error', 'Please complete all practice information markers before advancing.');
        return;
      }
      if (!/^\+91\d{10}$/.test(mobileNumber) && !/^\d{10}$/.test(mobileNumber)) {
        showToast('Invalid Mobile format', 'error', 'Please supply a 10 digit phone number (e.g., +919876543210).');
        return;
      }
    }

    const next = step + 1;
    setStep(next);
    saveProgressDraft(next);
    showToast(`Step ${step} Completed`, 'success', 'Progress draft stored securely.');
  };

  const handlePrevStep = () => {
    const prev = step - 1;
    setStep(prev);
    saveProgressDraft(prev);
  };

  // STEP 2: When specialty changes, auto-enable exact corresponding clinical modules
  const handleSpecialtyChange = (spec: string) => {
    setSpecialty(spec);
    const modules = SPECIALTY_MODULES_MAP[spec] || [];
    setSelectedModules(modules);
    saveProgressDraft();
  };

  // STEP 3: Invite Staff handler
  const handleInviteStaffSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!inviteName || !inviteEmail) {
      showToast('Validation Error', 'error', 'Please enter Name and Email address.');
      return;
    }
    inviteStaffMember(inviteEmail, inviteName, inviteRole);
    setInviteName('');
    setInviteEmail('');
    showToast('Invitation Transmitted', 'success', `Credential parameters delivered to ${inviteEmail}`);
  };

  // Copy copyable text helper
  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
    showToast('Copied to Clipboard', 'success', 'Unique authorization link copied to clipboard.');
  };

  // STEP 4: Submit & Complete Setup
  const handleCompleteSetup = () => {
    const slug = String(practiceName || '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const clinicPayload: Omit<Clinic, 'id' | 'createdAt'> = {
      name: practiceName,
      slug,
      address: `${address}, ${area ? area + ', ' : ''}${city}, ${stateName} - ${pinCode}`,
      phone: mobileNumber.startsWith('+91') ? mobileNumber : `+91 ${mobileNumber}`,
      email: practiceEmail,
      website: '',
      plan: 'free',
      status: 'active'
    };

    const settingsPayload: Omit<ClinicSettings, 'id' | 'clinicId' | 'updatedAt'> = {
      currency: '₹ INR', // Fixed
      timezone,
      taxNumber: gstNumber || undefined,
      logoUrl: practiceLogo,
      smsEnabled,
      emailEnabled,
      whatsappEnabled: false,
      autoBackup: true,
      openingHours,
      workingDays,
      appointmentDuration,
      reminderTiming,
      language,
      theme
    };

    completeOnboarding(clinicPayload, settingsPayload, selectedModules);
    localStorage.removeItem('careos-setup-wizard-draft'); // Clear onboarding cache draft
    showToast('Clinic Setup Succeeded', 'success', `Your clinical matrices are online. Mode: ${specialty}.`);
  };

  const stepLabels = [
    { num: 1, label: 'Clinic Information' },
    { num: 2, label: 'Specialty Selection' },
    { num: 3, label: 'Invite Staff' },
    { num: 4, label: 'Practice Preferences' }
  ];

  return (
    <div className="min-h-screen w-full flex bg-slate-50 dark:bg-slate-950 font-sans p-4 sm:p-6 lg:p-8 justify-center items-center">
      <div className="w-full max-w-4xl premium-card flex flex-col overflow-hidden">
        
        {/* Header Ribbon */}
        <div className="px-6 py-5 bg-slate-900 dark:bg-slate-950 border-b border-slate-800 flex items-center justify-between text-white">
          <div className="flex items-center gap-4">
            <CareOSLogo colorTheme="dark" className="w-36 h-auto" />
            <div className="h-4 w-[1px] bg-slate-700 hidden sm:block"></div>
            <span className="text-[10px] text-slate-400 font-mono tracking-wider uppercase hidden sm:block pt-0.5">Setup Matrix</span>
          </div>
          <div className="text-right">
            <span className="text-xs font-semibold text-brand-400 block">Step {step} of 4</span>
            <span className="text-[10px] text-slate-500 block font-mono">Status: Auto-Saving Draft</span>
          </div>
        </div>

        {/* Dynamic Progress Indicator Bar */}
        <div className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-150 dark:border-slate-800 px-6 py-4">
          <div className="flex justify-between items-center relative">
            <div className="absolute left-0 right-0 h-0.5 bg-slate-200 dark:bg-slate-800 top-1/2 -translate-y-1/2 z-0" />
            <div 
              className="absolute left-0 h-0.5 bg-brand-600 top-1/2 -translate-y-1/2 z-0 transition-all duration-300" 
              style={{ width: `${((step - 1) / 3) * 100}%` }}
            />

            {stepLabels.map((lbl) => (
              <div key={lbl.num} className="flex flex-col items-center relative z-10">
                <div 
                  className={`h-8 w-8 rounded-full flex items-center justify-center font-semibold text-xs transition-all duration-300 ${
                    step >= lbl.num 
                      ? 'bg-brand-600 text-white ring-4 ring-brand-100 dark:ring-brand-950' 
                      : 'bg-white dark:bg-slate-800 text-slate-400 border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {step > lbl.num ? <Check className="h-4 w-4" /> : lbl.num}
                </div>
                <span className={`text-[10px] font-semibold mt-1.5 hidden md:block ${step >= lbl.num ? 'text-slate-900 dark:text-slate-100' : 'text-slate-400'}`}>
                  {lbl.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Wizard Step Body */}
        <div className="p-6 sm:p-8 flex-1 overflow-y-auto max-h-[60vh]">
          
          {/* STEP 1: Practice Info */}
          {step === 1 && (
            <div className="flex flex-col gap-5">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
                <h3 className="font-display text-lg font-display font-semibold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
                  <Building className="h-5 w-5 text-brand-600" />
                  <span>Practice Information Matrix</span>
                </h3>
                <p className="text-xs text-slate-500 mt-1">Configure your primary clinical coordinates. Mandatory markers must be fully resolved.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Practice Name *</label>
                  <input
                    type="text"
                    value={practiceName}
                    onChange={(e) => setPracticeName(e.target.value)}
                    placeholder="e.g. Apollo Dental Center"
                    className="w-full px-3.5 py-2.5 premium-card text-slate-800 dark:text-slate-100 text-xs focus:border-slate-400 dark:focus:border-slate-600 focus:outline-none focus:ring-1 focus:ring-slate-400 dark:focus:ring-slate-600 placeholder-slate-400"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Owner Full Name *</label>
                  <input
                    type="text"
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="e.g. Dr. Rajesh Pillai"
                    className="w-full px-3.5 py-2.5 premium-card text-slate-800 dark:text-slate-100 text-xs focus:border-slate-400 dark:focus:border-slate-600 focus:outline-none focus:ring-1 focus:ring-slate-400 dark:focus:ring-slate-600 placeholder-slate-400"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Owner Mobile (+91) *</label>
                  <input
                    type="text"
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    placeholder="e.g. +919876543210"
                    className="w-full px-3.5 py-2.5 premium-card text-slate-800 dark:text-slate-100 text-xs focus:border-slate-400 dark:focus:border-slate-600 focus:outline-none focus:ring-1 focus:ring-slate-400 dark:focus:ring-slate-600 placeholder-slate-400"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Clinical Email *</label>
                  <input
                    type="email"
                    value={practiceEmail}
                    onChange={(e) => setPracticeEmail(e.target.value)}
                    placeholder="e.g. contact@apollodental.in"
                    className="w-full px-3.5 py-2.5 premium-card text-slate-800 dark:text-slate-100 text-xs focus:border-slate-400 dark:focus:border-slate-600 focus:outline-none focus:ring-1 focus:ring-slate-400 dark:focus:ring-slate-600 placeholder-slate-400"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Practice Registration Number *</label>
                  <input
                    type="text"
                    value={regNumber}
                    onChange={(e) => setRegNumber(e.target.value)}
                    placeholder="e.g. REG-99104-KAR"
                    className="w-full px-3.5 py-2.5 premium-card text-slate-800 dark:text-slate-100 text-xs focus:border-slate-400 dark:focus:border-slate-600 focus:outline-none focus:ring-1 focus:ring-slate-400 dark:focus:ring-slate-600 placeholder-slate-400"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">GST Registration Number (Optional)</label>
                  <input
                    type="text"
                    value={gstNumber}
                    onChange={(e) => setGstNumber(e.target.value)}
                    placeholder="e.g. 29AAAAA1111A1Z1"
                    className="w-full px-3.5 py-2.5 premium-card text-slate-800 dark:text-slate-100 text-xs focus:border-slate-400 dark:focus:border-slate-600 focus:outline-none focus:ring-1 focus:ring-slate-400 dark:focus:ring-slate-600 placeholder-slate-400"
                  />
                </div>

                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Street Address *</label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="e.g. 5th Floor, Medical City, MG Road"
                    className="w-full px-3.5 py-2.5 premium-card text-slate-800 dark:text-slate-100 text-xs focus:border-slate-400 dark:focus:border-slate-600 focus:outline-none focus:ring-1 focus:ring-slate-400 dark:focus:ring-slate-600 placeholder-slate-400"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Area / Locality</label>
                  <input
                    type="text"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    placeholder="e.g. Indiranagar"
                    className="w-full px-3.5 py-2.5 premium-card text-slate-800 dark:text-slate-100 text-xs focus:border-slate-400 dark:focus:border-slate-600 focus:outline-none focus:ring-1 focus:ring-slate-400 dark:focus:ring-slate-600 placeholder-slate-400"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">City *</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Bengaluru"
                    className="w-full px-3.5 py-2.5 premium-card text-slate-800 dark:text-slate-100 text-xs focus:border-slate-400 dark:focus:border-slate-600 focus:outline-none focus:ring-1 focus:ring-slate-400 dark:focus:ring-slate-600 placeholder-slate-400"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">District</label>
                  <input
                    type="text"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    placeholder="e.g. Bengaluru Urban"
                    className="w-full px-3.5 py-2.5 premium-card text-slate-800 dark:text-slate-100 text-xs focus:border-slate-400 dark:focus:border-slate-600 focus:outline-none focus:ring-1 focus:ring-slate-400 dark:focus:ring-slate-600 placeholder-slate-400"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">State *</label>
                  <input
                    type="text"
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    placeholder="e.g. Karnataka"
                    className="w-full px-3.5 py-2.5 premium-card text-slate-800 dark:text-slate-100 text-xs focus:border-slate-400 dark:focus:border-slate-600 focus:outline-none focus:ring-1 focus:ring-slate-400 dark:focus:ring-slate-600 placeholder-slate-400"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">PIN Code *</label>
                  <input
                    type="text"
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value)}
                    placeholder="e.g. 560038"
                    className="w-full px-3.5 py-2.5 premium-card text-slate-800 dark:text-slate-100 text-xs focus:border-slate-400 dark:focus:border-slate-600 focus:outline-none focus:ring-1 focus:ring-slate-400 dark:focus:ring-slate-600 placeholder-slate-400"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Practice Timezone *</label>
                  <select
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                    className="w-full px-3.5 py-2.5 premium-card text-slate-800 dark:text-slate-100 text-xs focus:border-slate-400 dark:focus:border-slate-600 focus:outline-none focus:ring-1 focus:ring-slate-400 dark:focus:ring-slate-600 placeholder-slate-400"
                  >
                    <option value="Asia/Kolkata">Asia/Kolkata (UTC +5:30) - Default</option>
                    <option value="America/Chicago">America/Chicago (CST)</option>
                    <option value="Europe/London">Europe/London (GMT)</option>
                    <option value="Asia/Singapore">Asia/Singapore (SGT)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Select Specialty & Smart Modules */}
          {step === 2 && (
            <div className="flex flex-col gap-5">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
                <h3 className="font-display text-lg font-display font-semibold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
                  <Layers className="h-5 w-5 text-brand-600" />
                  <span>Smart Clinical Specialty Matrices</span>
                </h3>
                <p className="text-xs text-slate-500 mt-1">Select your clinic category. Relevant medical modules will automatically compile and activate.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                
                {/* Specialty Selection Rail */}
                <div className="md:col-span-1 border-r border-slate-150 dark:border-slate-800 pr-4 flex flex-col gap-1.5 max-h-[350px] overflow-y-auto">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block px-1.5 mb-1 font-mono">Select Practice Type</span>
                  {Object.keys(SPECIALTY_MODULES_MAP).map((spec) => (
                    <button
                      key={spec}
                      type="button"
                      onClick={() => handleSpecialtyChange(spec)}
                      className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold transition-all flex items-center justify-between cursor-pointer ${
                        specialty === spec 
                          ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/40 dark:text-brand-400 border border-brand-200/40' 
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span>{spec}</span>
                      {specialty === spec && <HeartPulse className="h-3.5 w-3.5 text-brand-600 animate-pulse" />}
                    </button>
                  ))}
                </div>

                {/* Modules compilation live preview */}
                <div className="md:col-span-2 flex flex-col gap-4 bg-slate-50 dark:bg-slate-950/40 border border-slate-150 dark:border-slate-800/80 rounded-xl p-5">
                  <div className="flex items-center gap-2 text-slate-800 dark:text-slate-100">
                    <Sparkles className="h-4.5 w-4.5 text-brand-600" />
                    <span className="font-bold text-sm font-display">Activated Specialty Modules</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-4">
                    Based on your selection of <span className="font-bold text-slate-700 dark:text-slate-200">{specialty}</span>, the CareOS dynamic compiler is launching these active modules:
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-2">
                    {selectedModules.map((mod) => (
                      <div 
                        key={mod} 
                        className="flex items-center gap-2.5 premium-card"
                      >
                        <div className="h-5.5 w-5.5 rounded-full bg-success-50 dark:bg-success-950/40 flex items-center justify-center text-success-600">
                          <Check className="h-3 w-3" />
                        </div>
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{mod}</span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 pt-4 border-t border-slate-150 dark:border-slate-800/60">
                    <div className="flex items-start gap-2.5 text-[10px] text-brand-600 dark:text-brand-400 leading-4">
                      <ClipboardList className="h-4 w-4 flex-shrink-0" />
                      <span>
                        <strong>Dynamic Compilation:</strong> The active specialist layout compiles automatically into your database RLS schema, preparing specialized tables for instant write-access.
                      </span>
                    </div>
                  </div>

                </div>

              </div>
            </div>
          )}

          {/* STEP 3: Invite Staff */}
          {step === 3 && (
            <div className="flex flex-col gap-5">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
                <h3 className="font-display text-lg font-display font-semibold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
                  <User className="h-5 w-5 text-brand-600" />
                  <span>Delegate Workspace Access</span>
                </h3>
                <p className="text-xs text-slate-500 mt-1">Invite medical professionals, receptionist agents, lab technicians, and clinic managers to access the workspace.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Invite Staff Form */}
                <form onSubmit={handleInviteStaffSubmit} className="lg:col-span-5 flex flex-col gap-4 bg-slate-50 dark:bg-slate-950/20 border border-slate-150 dark:border-slate-800/80 p-5 rounded-xl">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-mono">Create Secure Invitation</span>
                  
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Staff Full Name</label>
                    <input
                      type="text"
                      value={inviteName}
                      onChange={(e) => setInviteName(e.target.value)}
                      placeholder="e.g. Dr. Alexander Mercer"
                      className="w-full px-3 py-2 premium-card text-slate-800 dark:text-slate-100 text-xs focus:border-brand-500 focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Staff Work Email</label>
                    <input
                      type="email"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      placeholder="e.g. alex@metrocardio.org"
                      className="w-full px-3 py-2 premium-card text-slate-800 dark:text-slate-100 text-xs focus:border-brand-500 focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Assigned Privilege Role</label>
                    <select
                      value={inviteRole}
                      onChange={(e) => setInviteRole(e.target.value as UserRole)}
                      className="w-full px-3 py-2 premium-card text-slate-800 dark:text-slate-100 text-xs focus:border-brand-500 focus:outline-none"
                    >
                      <option value="Doctor">Doctor / Medical Specialist</option>
                      <option value="Receptionist">Receptionist / Front Desk</option>
                      <option value="Assistant">Nurse / Assistant</option>
                      <option value="Lab Technician">Lab Technician</option>
                      <option value="Accountant">Accountant / Billing Clerk</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs py-2.5 rounded-xl transition-colors shadow-sm flex items-center justify-center gap-1.5 cursor-pointer mt-1"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Compile Invitation</span>
                  </button>
                </form>

                {/* Active invitations list */}
                <div className="lg:col-span-7 flex flex-col gap-3">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-mono">Invited Clinical Staff ({invitedStaff.length})</span>
                  
                  {invitedStaff.length === 0 ? (
                    <div className="border border-dashed border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center text-slate-400 text-xs">
                      No staff members invited yet. Use the configuration panel to register members.
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2.5 max-h-[300px] overflow-y-auto">
                      {invitedStaff.map((inv) => (
                        <div 
                          key={inv.id}
                          className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 p-3.5 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-slate-800 dark:text-slate-100">{inv.name}</span>
                              <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 capitalize">{inv.role}</span>
                            </div>
                            <div className="text-[10px] text-slate-400 mt-1 font-mono">{inv.email}</div>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <span className="text-[9px] font-mono uppercase font-bold text-warning-500 dark:text-warning-400 bg-warning-50 dark:bg-warning-950/20 px-1.5 py-0.5 rounded">Pending Auth</span>
                            <button
                              type="button"
                              onClick={() => handleCopyText(inv.inviteLink)}
                              className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-brand-600"
                              title="Copy secure link"
                            >
                              <Copy className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => resendInvitation(inv.id)}
                              className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-success-600"
                              title="Resend invitation"
                            >
                              <RefreshCw className="h-3.5 w-3.5 animate-spin-hover" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                </div>

              </div>
            </div>
          )}

          {/* STEP 4: Preferences */}
          {step === 4 && (
            <div className="flex flex-col gap-5">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
                <h3 className="font-display text-lg font-display font-semibold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
                  <Settings className="h-5 w-5 text-brand-600" />
                  <span>Administrative Preferences</span>
                </h3>
                <p className="text-xs text-slate-500 mt-1">Configure appointment cycles, operational schedules, currency configurations, and layout interfaces.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                
                {/* Working Days */}
                <div className="flex flex-col gap-2">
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
                          {(day || '').substring(0, 3)}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Operating Hours */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Operational Working Hours</label>
                  <input
                    type="text"
                    value={openingHours}
                    onChange={(e) => setOpeningHours(e.target.value)}
                    placeholder="e.g. 09:00 - 18:00"
                    className="w-full px-3 py-2 premium-card text-slate-800 dark:text-slate-100 text-xs focus:border-brand-500 focus:outline-none"
                  />
                </div>

                {/* Appointment Duration */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Appointment Duration Interval</label>
                  <select
                    value={appointmentDuration}
                    onChange={(e) => setAppointmentDuration(Number(e.target.value))}
                    className="w-full px-3 py-2 premium-card text-slate-800 dark:text-slate-100 text-xs focus:border-brand-500 focus:outline-none"
                  >
                    <option value={10}>10 Minutes</option>
                    <option value={15}>15 Minutes (Default)</option>
                    <option value={20}>20 Minutes</option>
                    <option value={30}>30 Minutes</option>
                    <option value={45}>45 Minutes</option>
                    <option value={60}>60 Minutes</option>
                  </select>
                </div>

                {/* Language selection */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Clinical Display Language</label>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="w-full px-3 py-2 premium-card text-slate-800 dark:text-slate-100 text-xs focus:border-brand-500 focus:outline-none"
                  >
                    <option value="English">English (Standard)</option>
                    <option value="Hindi">Hindi (हिन्दी)</option>
                    <option value="Marathi">Marathi (मराठी)</option>
                  </select>
                </div>

                {/* Theme Selection */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Portal Visual Interface</label>
                  <select
                    value={theme}
                    onChange={(e) => setTheme(e.target.value as any)}
                    className="w-full px-3 py-2 premium-card text-slate-800 dark:text-slate-100 text-xs focus:border-brand-500 focus:outline-none"
                  >
                    <option value="light">Light Theme - Healthcare Blue (Default)</option>
                    <option value="dark">Immersive Deep Dark Theme</option>
                    <option value="system">Follow System Preferences</option>
                  </select>
                </div>

                {/* Currency preference - FIXED INR */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Clinical Currency Denomination</label>
                  <div className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-xl text-xs font-mono font-bold border border-slate-200 dark:border-slate-700">
                    Indian Rupee (₹ INR) - Version 1 Standard
                  </div>
                </div>

                {/* Notification preferences */}
                <div className="flex flex-col gap-2 md:col-span-2 bg-slate-50 dark:bg-slate-950/20 p-4 rounded-xl border border-slate-150 dark:border-slate-800">
                  <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 block mb-1">Automated Patient Notifications</span>
                  <div className="flex flex-wrap gap-4 mt-1">
                    <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 select-none cursor-pointer">
                      <input
                        type="checkbox"
                        checked={emailEnabled}
                        onChange={(e) => setEmailEnabled(e.target.checked)}
                        className="rounded border-slate-300 text-brand-600 h-4.5 w-4.5"
                      />
                      <span>Email Delivery Matrix</span>
                    </label>

                    <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 select-none cursor-pointer">
                      <input
                        type="checkbox"
                        checked={smsEnabled}
                        onChange={(e) => setSmsEnabled(e.target.checked)}
                        className="rounded border-slate-300 text-brand-600 h-4.5 w-4.5"
                      />
                      <span>SMS Cellular Vector</span>
                    </label>

                    <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 select-none cursor-pointer">
                      <input
                        type="checkbox"
                        checked={pushEnabled}
                        onChange={(e) => setPushEnabled(e.target.checked)}
                        className="rounded border-slate-300 text-brand-600 h-4.5 w-4.5"
                      />
                      <span>Push Web Notifications</span>
                    </label>
                  </div>

                  <div className="flex flex-col gap-1.5 mt-3">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">Reminder Timing Threshold</label>
                    <select
                      value={reminderTiming}
                      onChange={(e) => setReminderTiming(e.target.value)}
                      className="w-full px-5 py-2.5 premium-card text-slate-800 dark:text-slate-100 text-[11px] focus:border-brand-500 focus:outline-none max-w-xs"
                    >
                      <option value="1 hour before">1 hour before consultation</option>
                      <option value="2 hours before">2 hours before consultation (Default)</option>
                      <option value="24 hours before">24 hours before consultation</option>
                    </select>
                  </div>
                </div>

              </div>
            </div>
          )}

        </div>

        {/* Wizard Footer Nav Controls */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-900/40 border-t border-slate-150 dark:border-slate-800 flex justify-between items-center">
          <button
            type="button"
            onClick={handlePrevStep}
            disabled={step === 1}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-700 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Previous Step</span>
          </button>

          {step < 4 ? (
            <button
              type="button"
              onClick={handleNextStep}
              className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs rounded-xl transition-colors shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              <span>Save & Continue</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleCompleteSetup}
              className="px-6 py-2.5 bg-success-600 hover:bg-success-700 text-white font-semibold text-xs rounded-xl transition-all shadow-md shadow-success-500/10 flex items-center gap-1.5 cursor-pointer animate-pulse"
            >
              <Check className="h-4 w-4" />
              <span>Finalize Clinical Matrices</span>
            </button>
          )}
        </div>

      </div>
    </div>
  );
}
