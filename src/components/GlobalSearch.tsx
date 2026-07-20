/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import {
  Search,
  Command,
  X,
  Shield,
  ArrowRight,
  Table,
  Server,
  Settings,
  FileText,
  Users,
  Calendar,
  CreditCard,
  Clipboard,
  FlaskConical,
  ShieldAlert,
  Stethoscope
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { UserRole } from '../types';
import { dbService } from '../lib/dbService';

interface SearchItem {
  id: string;
  title: string;
  subtitle: string;
  category: 'Patients' | 'Doctors' | 'Appointments' | 'Invoices' | 'Prescriptions' | 'Lab Reports' | 'Insurance Claims' | 'Workspace Pages' | 'Simulate Security Roles';
  icon: any;
  action: () => void;
  searchText: string; // Combined search keywords for deep search
}

interface GlobalSearchProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (tabId: string) => void;
}

export default function GlobalSearch({ isOpen, onClose, onNavigate }: GlobalSearchProps) {
  const { signIn } = useAuth();
  const { showToast } = useToast();
  
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // 1. Debounce logic
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(query);
    }, 200);
    return () => clearTimeout(handler);
  }, [query]);

  // Load searchable database items
  const [searchItems, setSearchItems] = useState<SearchItem[]>([]);

  useEffect(() => {
    if (!isOpen) return;

    const patients = dbService.getPatients();
    const appointments = dbService.getAppointments();
    const invoices = dbService.getInvoices();
    const prescriptions = dbService.getPrescriptions();
    const labReports = dbService.getLabReports();
    const claims = dbService.getClaims();

    const items: SearchItem[] = [
      // WORKSPACE PAGES
      {
        id: 'p-dash',
        title: 'Practice Overview Dashboard',
        subtitle: 'View active clinical operations, waiting queue, and role stats',
        category: 'Workspace Pages',
        icon: Command,
        action: () => {
          onNavigate('overview');
          onClose();
        },
        searchText: 'practice overview dashboard active clinical operations stats waiting queue'
      },
      {
        id: 'p-schema',
        title: 'Database Schema & Tables Explorer',
        subtitle: 'Inspect relational postgres tables, columns, and constraint rules',
        category: 'Workspace Pages',
        icon: Table,
        action: () => {
          onNavigate('schema');
          onClose();
        },
        searchText: 'database schema tables explorer inspect relational postgres columns constraints rules'
      },
      {
        id: 'p-supabase',
        title: 'Supabase Server Integration',
        subtitle: 'Configure live database endpoints, credentials, and API keys',
        category: 'Workspace Pages',
        icon: Server,
        action: () => {
          onNavigate('supabase');
          onClose();
        },
        searchText: 'supabase server integration configure live database endpoints credentials api keys'
      },
      {
        id: 'p-settings',
        title: 'Clinic System Settings',
        subtitle: 'Manage clinic metadata, currency preference, backup schedules, and alerts',
        category: 'Workspace Pages',
        icon: Settings,
        action: () => {
          onNavigate('settings');
          onClose();
        },
        searchText: 'clinic system settings manage clinic metadata currency preference backup schedules alerts'
      },
      {
        id: 'p-audits',
        title: 'Audit Logs & Security Trails',
        subtitle: 'Review secure user actions, role switching, and clinical data telemetry (HIPAA)',
        category: 'Workspace Pages',
        icon: FileText,
        action: () => {
          onNavigate('audits');
          onClose();
        },
        searchText: 'audit logs security trails review secure user actions role switching clinical data telemetry hipaa'
      },

      // SIMULATION ROLES
      ...(['Clinic Owner', 'Doctor', 'Receptionist', 'Assistant', 'Lab Technician', 'Accountant', 'Admin'] as UserRole[]).map((role) => ({
        id: `role-${String(role || '').toLowerCase().replace(/\s+/g, '-')}`,
        title: `Simulate Role: ${role}`,
        subtitle: `Switch current session to ${role} security credentials`,
        category: 'Simulate Security Roles' as const,
        icon: Shield,
        action: () => {
          signIn(role);
          showToast(`Privileges Switch`, 'success', `Signed in as ${role} simulation mode.`);
          onClose();
        },
        searchText: `simulate role switch security credentials privilege access ${String(role || '').toLowerCase()}`
      })),

      // PATIENTS
      ...patients.map(p => ({
        id: `pat-${p.id}`,
        title: p.name,
        subtitle: `Age: ${p.age} | ${p.gender} | Reg: ${p.regNo} | Tel: ${p.phone}`,
        category: 'Patients' as const,
        icon: Users,
        action: () => {
          onNavigate('patients');
          showToast('Patient Details Loaded', 'info', `${p.name} is a registered patient under Reg No ${p.regNo}.`);
          onClose();
        },
        searchText: `${p.name} ${p.age} ${p.gender} ${p.regNo} ${p.phone} ${p.email} patient profile`
      })),

      // DOCTORS
      {
        id: 'doc-mercer',
        title: 'Dr. Alexander Mercer',
        subtitle: 'Senior Consultant Cardiology | Specialty: Heart valve repairs, ECG reviews',
        category: 'Doctors',
        icon: Stethoscope,
        action: () => {
          onNavigate('overview');
          showToast('Doctor Information', 'info', 'Consulting Dr. Alexander Mercer for Cardiology.');
          onClose();
        },
        searchText: 'dr alexander mercer senior consultant cardiology heart valve repairs ecg reviews doctor'
      },
      {
        id: 'doc-jenkins',
        title: 'Dr. Sarah Jenkins',
        subtitle: 'Consulting Neurologist | Specialty: CNS pathways, brain contrast, EEG diagnostics',
        category: 'Doctors',
        icon: Stethoscope,
        action: () => {
          onNavigate('overview');
          showToast('Doctor Information', 'info', 'Consulting Dr. Sarah Jenkins for Neurology.');
          onClose();
        },
        searchText: 'dr sarah jenkins neurologist neuro central nervous system contrast eeg doctor'
      },

      // APPOINTMENTS
      ...appointments.map(a => ({
        id: `apt-${a.id}`,
        title: `Appointment: ${a.patientName} with ${a.doctorName}`,
        subtitle: `Time: ${a.time} on ${a.date} | Dept: ${a.specialty} | Status: ${(a.status || '').replace('_', ' ')}`,
        category: 'Appointments' as const,
        icon: Calendar,
        action: () => {
          onNavigate('overview');
          showToast('Consultation Slot Selected', 'info', `${a.patientName} is scheduled with ${a.doctorName} at ${a.time}.`);
          onClose();
        },
        searchText: `${a.patientName} ${a.doctorName} ${a.time} ${a.date} ${a.specialty} ${a.status} appointment booking`
      })),

      // INVOICES
      ...invoices.map(inv => ({
        id: `inv-${inv.id}`,
        title: `Invoice #${inv.id} for ${inv.patientName}`,
        subtitle: `Amount: ₹${inv.amount.toLocaleString('en-IN')} | Status: ${String(inv.status || '').toUpperCase()} | Date: ${inv.date}`,
        category: 'Invoices' as const,
        icon: CreditCard,
        action: () => {
          onNavigate('overview');
          showToast('Billing Details', 'info', `Invoice #${inv.id} for ₹${inv.amount} is currently marked as ${inv.status}.`);
          onClose();
        },
        searchText: `invoice billing ${inv.id} ${inv.patientName} ${inv.amount} ${inv.status} ${inv.date}`
      })),

      // PRESCRIPTIONS
      ...prescriptions.map(rx => ({
        id: `rx-${rx.id}`,
        title: `Digital Rx: ${rx.id} for ${rx.patientName}`,
        subtitle: `Meds: ${rx.medications} | Signed by: ${rx.doctorName}`,
        category: 'Prescriptions' as const,
        icon: Clipboard,
        action: () => {
          onNavigate('overview');
          showToast('Prescription Log', 'info', `Medications: ${rx.medications} written by ${rx.doctorName}.`);
          onClose();
        },
        searchText: `prescription digital rx ${rx.id} ${rx.patientName} ${rx.medications} ${rx.doctorName}`
      })),

      // LAB REPORTS
      ...labReports.map(rep => ({
        id: `lab-${rep.id}`,
        title: `Lab Test #${rep.id} - ${rep.testName}`,
        subtitle: `Patient: ${rep.patientName} | Priority: ${String(rep.priority || '').toUpperCase()} | Status: ${rep.status}`,
        category: 'Lab Reports' as const,
        icon: FlaskConical,
        action: () => {
          onNavigate('overview');
          showToast('Lab Diagnostics', 'info', `Test "${rep.testName}" for ${rep.patientName} is marked as ${rep.status}.`);
          onClose();
        },
        searchText: `lab report test pathology diagnostics ${rep.id} ${rep.testName} ${rep.patientName} ${rep.priority} ${rep.status}`
      })),

      // INSURANCE CLAIMS
      ...claims.map(clm => ({
        id: `clm-${clm.id}`,
        title: `Insurance Claim #${clm.id} - ${clm.provider}`,
        subtitle: `Patient: ${clm.patientName} | Amount: ₹${clm.amount.toLocaleString('en-IN')} | Status: ${clm.status}`,
        category: 'Insurance Claims' as const,
        icon: ShieldAlert,
        action: () => {
          onNavigate('overview');
          showToast('Insurance Claim Status', 'info', `Claim #${clm.id} with ${clm.provider} is currently ${clm.status}.`);
          onClose();
        },
        searchText: `insurance claim provider ${clm.id} ${clm.provider} ${clm.patientName} ${clm.amount} ${clm.status}`
      }))
    ];

    setSearchItems(items);
  }, [isOpen, onNavigate, signIn, showToast]);

  // 2. Filter items using the debounced query
  const filteredItems = searchItems.filter((item) => {
    if (!debouncedQuery) return true;
    const keywords = String(debouncedQuery || '').toLowerCase().split(/\s+/).filter(Boolean);
    return keywords.every(kw => String(item.searchText || '').toLowerCase().includes(kw));
  });

  // Focus input on mount
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 60);
      setSelectedIndex(0);
      setQuery('');
    }
  }, [isOpen]);

  // Handle outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        onClose();
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  // Handle keyboard navigation
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (!isOpen) return;

      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % Math.max(1, filteredItems.length));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + filteredItems.length) % Math.max(1, filteredItems.length));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredItems[selectedIndex]) {
          filteredItems[selectedIndex].action();
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, selectedIndex, filteredItems, onClose]);

  if (!isOpen) return null;

  // Group items by category for rendering
  const categories = Array.from(new Set(filteredItems.map((item) => item.category)));

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-slate-900/60 backdrop-blur-sm">
      <div
        ref={containerRef}
        className="w-full max-w-2xl premium-card shadow-2xl overflow-hidden flex flex-col max-h-[550px]"
      >
        {/* Search header */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-100 dark:border-slate-800">
          <Search className="h-5 w-5 text-slate-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Search patients, phone, doctor, invoice, prescriptions, claim codes..."
            className="flex-grow bg-transparent border-none outline-none text-slate-800 dark:text-slate-100 placeholder-slate-400 font-sans text-sm focus:ring-0 focus:border-none"
          />
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 text-[10px] font-mono text-slate-500 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700">
            <span>ESC</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Results */}
        <div className="flex-grow overflow-y-auto p-2">
          {filteredItems.length === 0 ? (
            <div className="py-12 px-4 text-center">
              <Command className="h-8 w-8 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No matching clinical records</p>
              <p className="text-xs text-slate-400 mt-1">Try searching a patient phone number, diagnostic test name, Rx, or claim provider.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {categories.map((cat) => {
                const catItems = filteredItems.filter((item) => item.category === cat);
                return (
                  <div key={cat} className="flex flex-col">
                    <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest px-5 py-2.5 font-sans">
                      {cat}
                    </span>
                    <div className="flex flex-col gap-0.5">
                      {catItems.map((item) => {
                        const globalIndex = filteredItems.findIndex((fi) => fi.id === item.id);
                        const isSelected = globalIndex === selectedIndex;
                        const ItemIcon = item.icon;

                        return (
                          <button
                            key={item.id}
                            onClick={item.action}
                            onMouseEnter={() => setSelectedIndex(globalIndex)}
                            className={`flex items-center gap-3 w-full px-3 py-2 rounded-xl text-left transition-colors ${
                              isSelected
                                ? 'bg-brand-50 dark:bg-brand-950/40 text-brand-700 dark:text-brand-300 font-medium'
                                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                            }`}
                          >
                            <div
                              className={`p-2 rounded-lg ${
                                isSelected
                                  ? 'bg-brand-100 dark:bg-brand-900/60 text-brand-600'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                              }`}
                            >
                              <ItemIcon className="h-4 w-4" />
                            </div>
                            <div className="flex-grow min-w-0">
                              <div className="text-xs font-bold font-sans text-slate-800 dark:text-slate-100 truncate">{item.title}</div>
                              <div
                                className={`text-[10px] truncate ${
                                  isSelected ? 'text-brand-600/80 dark:text-brand-400' : 'text-slate-400'
                                }`}
                              >
                                {item.subtitle}
                              </div>
                            </div>
                            {isSelected && <ArrowRight className="h-4 w-4 text-brand-600 flex-shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-2.5 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800 flex justify-between text-[10px] font-mono text-slate-400">
          <div className="flex gap-4">
            <span>↑↓ Navigate</span>
            <span>ENTER Open Record</span>
          </div>
          <span>Esc Cancel</span>
        </div>
      </div>
    </div>
  );
}
