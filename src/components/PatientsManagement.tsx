/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Users, UserPlus, Search, Filter, AlertTriangle, Trash2, Edit2, 
  ChevronRight, ArrowLeft, Heart, ShieldAlert, CreditCard, Clock,
  BookOpen, Star, ShieldCheck, Check
} from 'lucide-react';
import { motion } from 'motion/react';
import { dbService, PatientRecord } from '../lib/dbService';
import { useToast } from '../contexts/ToastContext';
import { useAuth } from '../contexts/AuthContext';
import PatientRegistrationForm from './PatientRegistrationForm';
import PatientProfileView from './PatientProfileView';
import EmptyState from './EmptyState';
import { TableSkeleton } from './Skeleton';
import ConfirmationDialog from './ConfirmationDialog';

type ViewMode = 'list' | 'register' | 'profile' | 'edit';

export default function PatientsManagement() {
  const { showToast } = useToast();
  const { user, logAction } = useAuth();

  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [patients, setPatients] = useState<PatientRecord[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<PatientRecord | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [patientToDelete, setPatientToDelete] = useState<PatientRecord | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 400);
    return () => clearTimeout(timer);
  }, [viewMode]);

  // Search & Filters state
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('all');
  const [selectedTagFilter, setSelectedTagFilter] = useState<string>('all');
  const [showTrash, setShowTrash] = useState(false);
  
  // Recent Searches state
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    const saved = localStorage.getItem('careos-recent-patient-searches');
    return saved ? JSON.parse(saved) : [];
  });

  // Keyboard navigation states for instant search results dropdown
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [keyboardSelectedIndex, setKeyboardSelectedIndex] = useState(-1);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Load and subscribe to database mutations
  useEffect(() => {
    const loadPatients = () => {
      setPatients(dbService.getPatients());
    };
    loadPatients();
    window.addEventListener('db-update', loadPatients);
    return () => window.removeEventListener('db-update', loadPatients);
  }, []);

  // Listen for automated tab transition + patient selection triggers for 1-click patient record opening
  useEffect(() => {
    const checkForSharedPatient = () => {
      const sharedPatientId = localStorage.getItem('careos-active-patient-id');
      if (sharedPatientId) {
        const found = dbService.getPatients().find(p => p.id === sharedPatientId);
        if (found) {
          setSelectedPatient(found);
          setViewMode('profile');
        }
        localStorage.removeItem('careos-active-patient-id');
      }
    };
    checkForSharedPatient();
    window.addEventListener('careos-select-patient', checkForSharedPatient);
    return () => window.removeEventListener('careos-select-patient', checkForSharedPatient);
  }, [patients]);

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 250);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  // Handle adding recent search query
  const addRecentSearch = (query: string) => {
    if (!String(query || '').trim()) return;
    const filtered = recentSearches.filter(q => String(q || '').toLowerCase() !== String(query || '').toLowerCase());
    const updated = [String(query || '').trim(), ...filtered].slice(0, 5); // cap at 5
    setRecentSearches(updated);
    localStorage.setItem('careos-recent-patient-searches', JSON.stringify(updated));
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    localStorage.removeItem('careos-recent-patient-searches');
    showToast('Cleared', 'info', 'Recent patient search history cleared.');
  };

  // Filter patients
  const filteredPatients = patients.filter(patient => {
    // Check soft-delete status matching
    const matchesTrash = showTrash ? !!patient.isDeleted : !patient.isDeleted;
    if (!matchesTrash) return false;

    // Search matching: name, primary phone, email, registration number, gov ID
    const q = String(debouncedQuery || '').toLowerCase();
    const matchesSearch = q === '' || 
      String(patient.name || '').toLowerCase().includes(q) ||
      patient.phone.includes(q) ||
      String(patient.email || '').toLowerCase().includes(q) ||
      String(patient.regNo || '').toLowerCase().includes(q) ||
      (patient.govId && patient.String(govId || '').toLowerCase().includes(q));

    // Status matching
    const matchesStatus = selectedStatusFilter === 'all' || patient.status === selectedStatusFilter;

    // Tag matching
    const matchesTag = selectedTagFilter === 'all' || (patient.tags && patient.tags.includes(selectedTagFilter));

    return matchesSearch && matchesStatus && matchesTag;
  });

  // Keyboard navigation on search input box
  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    const resultsCount = filteredPatients.slice(0, 6).length; // limit dropdown search to top 6
    if (!isSearchFocused || resultsCount === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setKeyboardSelectedIndex(prev => (prev + 1 >= resultsCount ? 0 : prev + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setKeyboardSelectedIndex(prev => (prev - 1 < 0 ? resultsCount - 1 : prev - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (keyboardSelectedIndex >= 0 && keyboardSelectedIndex < resultsCount) {
        const targetPatient = filteredPatients[keyboardSelectedIndex];
        handleSelectPatient(targetPatient);
      } else if (String(searchQuery || '').trim() !== '') {
        addRecentSearch(searchQuery);
        setIsSearchFocused(false);
      }
    } else if (e.key === 'Escape') {
      setIsSearchFocused(false);
      searchInputRef.current?.blur();
    }
  };

  const handleSelectPatient = (patient: PatientRecord) => {
    setSelectedPatient(patient);
    setViewMode('profile');
    setIsSearchFocused(false);
    addRecentSearch(patient.name);
    logAction('PATIENT_VIEW', 'Patient', `Viewed clinical details of ${patient.name} (${patient.regNo})`, patient.id);
  };

  const handleDeletePatient = (patient: PatientRecord) => {
    // RBAC check: only Admin or Clinic Owner can delete patients
    if (!['Admin', 'Clinic Owner'].includes(user?.role || '')) {
      showToast('Action Inhibited', 'error', 'Your current role lacks administrative privilege to delete patient profiles.');
      return;
    }
    setPatientToDelete(patient);
    setDeleteConfirmOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!patientToDelete) return;
    dbService.deletePatient(patientToDelete.id);
    logAction('PATIENT_DELETE', 'Patient', `Soft-deleted patient file of ${patientToDelete.name} (${patientToDelete.regNo})`, patientToDelete.id);
    showToast('Patient Deleted', 'success', `File of ${patientToDelete.name} has been soft-deleted and moved to trash.`);
    if (selectedPatient?.id === patientToDelete.id) {
      setSelectedPatient(null);
      setViewMode('list');
    }
    setDeleteConfirmOpen(false);
    setPatientToDelete(null);
    setPatients(dbService.getPatients());
  };

  const handleRestorePatient = (patient: PatientRecord) => {
    // RBAC check: only Admin or Clinic Owner can restore patients
    if (!['Admin', 'Clinic Owner'].includes(user?.role || '')) {
      showToast('Action Inhibited', 'error', 'Your current role lacks administrative privilege to restore patient profiles.');
      return;
    }
    dbService.restorePatient(patient.id);
    logAction('PATIENT_RESTORED', 'Patient', `Restored patient file of ${patient.name} (${patient.regNo})`, patient.id);
    showToast('Patient Restored', 'success', `File of ${patient.name} restored successfully.`);
    setPatients(dbService.getPatients());
  };

  const handleEditPatient = (patientToEdit: PatientRecord) => {
    // RBAC check: allowed for clinical staff
    if (!['Admin', 'Clinic Owner', 'Doctor', 'Receptionist', 'Assistant'].includes(user?.role || '')) {
      showToast('Access Blocked', 'error', 'Your role is not authorized to edit clinical documents.');
      return;
    }
    setSelectedPatient(patientToEdit);
    setViewMode('edit');
  };

  // Clinic Statistics calculation
  const stats = {
    total: patients.length,
    active: patients.filter(p => p.status === 'Active' || !p.status).length,
    vip: patients.filter(p => p.tags?.includes('VIP') || p.tags?.includes('High Risk')).length,
    outstanding: patients.reduce((acc, curr) => acc + (curr.outstandingBalance || 0), 0)
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="space-y-6 font-sans select-none"
    >
      
      {/* Title Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white/80 dark:bg-slate-900/60 p-6 rounded-xl border border-slate-200/50 dark:border-slate-800/50 backdrop-blur-sm">
        <div>
          <h2 className="text-xl font-display font-semibold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <Users className="h-5.5 w-5.5 text-brand-600 dark:text-brand-400" /> Patient Management System
          </h2>
          <p className="text-xs text-slate-500 mt-1 dark:text-slate-400">
            Secure clinical records registry optimized for Indian and global multi-specialty workflows
          </p>
        </div>

        {viewMode === 'list' && (
          <button
            onClick={() => setViewMode('register')}
            className="premium-button btn-primary"
          >
            <UserPlus className="h-4 w-4" /> Register New Patient
          </button>
        )}
      </div>

      {/* Main stats counters */}
      {viewMode === 'list' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Registered', val: stats.total, color: 'text-brand-600 dark:text-brand-400', desc: 'Patients in clinic database' },
            { label: 'Active Roster', val: stats.active, color: 'text-success-600 dark:text-success-400', desc: 'Actively consulting' },
            { label: 'Critical / VIP Alerts', val: stats.vip, color: 'text-danger-600 dark:text-danger-400', desc: 'VIP or High Risk tags active' },
            { label: 'Outstanding Invoices', val: `₹${stats.outstanding.toLocaleString('en-IN')}`, color: 'text-warning-600 dark:text-warning-400', desc: 'Cumulative unpaid ledger balance' },
          ].map((card, idx) => (
            <div key={idx} className="premium-card">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">{card.label}</span>
              <div className={`text-xl font-display font-semibold tracking-tight ${card.color} font-sans mt-1.5`}>{card.val}</div>
              <span className="text-[10px] text-slate-500 mt-1 block dark:text-slate-400">{card.desc}</span>
            </div>
          ))}
        </div>
      )}

      {/* Dynamic View rendering */}
      {viewMode === 'list' && (
        <div className="space-y-6">
          
          {/* Advanced Search & Filtering Box */}
          <div className="premium-card space-y-4">
            
            <div className="relative font-sans">
              <label className="block text-[11px] font-mono text-slate-400 uppercase tracking-widest mb-1.5">
                Clinical Fast Search Engine (Press Enter to Lock)
              </label>
              <div className="relative">
                <Search className="absolute left-3.5 top-2.5 h-4.5 w-4.5 text-slate-400" />
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search by Patient Name, ID, Mobile No, Email, Aadhaar, passport..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setKeyboardSelectedIndex(-1);
                    setIsSearchFocused(true);
                  }}
                  onFocus={() => setIsSearchFocused(true)}
                  onKeyDown={handleSearchKeyDown}
                  className="w-full pl-10 pr-4 py-2 border border-slate-200/60 dark:border-slate-700/60 rounded-lg bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-white text-sm focus:ring-1 focus:ring-slate-400 focus:border-slate-400 dark:focus:ring-slate-600 dark:focus:border-slate-600 outline-none backdrop-blur-sm transition-all placeholder-slate-400 font-sans"
                />
              </div>

              {/* Autocomplete keyboard navigation list dropdown */}
              {isSearchFocused && String(searchQuery || '').trim().length > 0 && (
                <div className="absolute left-0 right-0 mt-1.5 bg-white/90 dark:bg-slate-900/90 border border-slate-200/60 dark:border-slate-800/60 shadow-lg rounded-lg backdrop-blur-xl z-20 overflow-hidden font-sans max-h-64 overflow-y-auto">
                  <div className="px-3.5 py-1.5 bg-slate-50 dark:bg-slate-950 text-[10px] font-mono text-slate-400 uppercase tracking-wider flex justify-between">
                    <span>Keyboard Results matching: "{searchQuery}"</span>
                    <span>Use ↑↓ arrows & Enter</span>
                  </div>
                  {filteredPatients.slice(0, 6).length > 0 ? (
                    filteredPatients.slice(0, 6).map((p, index) => {
                      const isSelected = index === keyboardSelectedIndex;
                      return (
                        <div
                          key={p.id}
                          onClick={() => handleSelectPatient(p)}
                          onMouseEnter={() => setKeyboardSelectedIndex(index)}
                          className={`px-5 py-2.5.5 text-xs flex justify-between items-center cursor-pointer border-b last:border-0 dark:border-slate-800 ${
                            isSelected ? 'bg-brand-50 dark:bg-slate-800 text-brand-700 dark:text-white font-semibold' : 'text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <div>
                            <span className="block font-bold">{p.name} <span className="text-[10px] text-slate-400 font-mono font-normal">({p.regNo})</span></span>
                            <span className="text-[10px] text-slate-400 font-mono">{p.phone} • {p.gender}</span>
                          </div>
                          <ChevronRight className="h-3.5 w-3.5 opacity-60" />
                        </div>
                      );
                    })
                  ) : (
                    <div className="p-4 text-center text-slate-400 text-xs font-mono">No matching records found</div>
                  )}
                </div>
              )}
            </div>

            {/* Recent Searches and Filter Badges */}
            <div className="flex flex-col md:flex-row justify-between gap-4 pt-2 border-t border-slate-50 dark:border-slate-850 text-xs">
              
              {/* Recent searches display */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500 uppercase">Recent Searches:</span>
                {recentSearches.length > 0 ? (
                  <>
                    {recentSearches.map((query, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          setSearchQuery(query);
                          setDebouncedQuery(query);
                        }}
                        className="px-2.5 py-1 bg-slate-50 hover:bg-slate-100 border rounded-lg text-[10px] font-mono text-slate-600 cursor-pointer"
                      >
                        {query}
                      </button>
                    ))}
                    <button onClick={clearRecentSearches} className="text-[10px] text-danger-500 hover:underline cursor-pointer font-semibold ml-1">Clear history</button>
                  </>
                ) : (
                  <span className="text-[10px] text-slate-400 italic">No recent lookups</span>
                )}
              </div>

              {/* Dropdown filters */}
              <div className="flex items-center gap-2 flex-wrap">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-mono text-slate-400 uppercase">Status:</span>
                  <select
                    value={selectedStatusFilter}
                    onChange={(e) => setSelectedStatusFilter(e.target.value)}
                    className="px-2.5 py-1 bg-slate-50 border rounded-lg text-[11px] font-sans text-slate-600 outline-none"
                  >
                    <option value="all">All States</option>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="Deceased">Deceased</option>
                    <option value="Blocked">Blocked</option>
                  </select>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-mono text-slate-400 uppercase">Clinical Tag:</span>
                  <select
                    value={selectedTagFilter}
                    onChange={(e) => setSelectedTagFilter(e.target.value)}
                    className="px-2.5 py-1 bg-slate-50 border rounded-lg text-[11px] font-sans text-slate-600 outline-none"
                  >
                    <option value="all">All Tags</option>
                    <option value="Diabetic">Diabetic</option>
                    <option value="Hypertension">Hypertension</option>
                    <option value="Senior Citizen">Senior Citizen</option>
                    <option value="Pregnant">Pregnant</option>
                    <option value="VIP">VIP</option>
                    <option value="High Risk">High Risk</option>
                    <option value="Insurance Patient">Insurance Patient</option>
                  </select>
                </div>

                <button
                  onClick={() => {
                    setShowTrash(!showTrash);
                    setSelectedPatient(null);
                  }}
                  className={`px-3 py-1 bg-slate-50 border rounded-lg text-[11px] font-sans font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                    showTrash
                      ? 'bg-danger-50 dark:bg-danger-950/20 text-danger-600 dark:text-danger-400 border-danger-200 dark:border-danger-900/40 shadow-sm'
                      : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                  title="Toggle trash bin view of soft-deleted patient records"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {showTrash ? 'Show Active Directory' : 'Trash Archive'}
                </button>
              </div>

            </div>

          </div>

          {/* Patient Directory List Display */}
          <div className="premium-card overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex justify-between items-center">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 font-mono">
                {showTrash ? 'Patient Soft-Deleted Archive' : 'Patient Ledger Listing'} ({filteredPatients.length} Matches)
              </span>
              <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
                Sorted by newest registration record
              </span>
            </div>

            {isLoading ? (
              <TableSkeleton />
            ) : patients.length === 0 ? (
              <EmptyState
                icon={Users}
                title="No patients found"
                description="Your medical record database is currently empty. Click 'New Patient Registration' to create your first patient."
                actionLabel="New Patient Registration"
                onAction={() => setViewMode('register')}
              />
            ) : filteredPatients.length > 0 ? (
              
<div className="overflow-x-auto w-full">
  <table className="modern-table">
    <thead>
      <tr>
        <th>Patient Details</th>
        <th>Contact</th>
        <th>Demographics</th>
        <th>Balance (₹)</th>
        <th>Status</th>
        <th>Actions</th>
      </tr>
    </thead>
    <tbody>
      {filteredPatients.map((p) => (
        <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors group">
          <td className="px-5 py-3" onClick={() => handleSelectPatient(p)}>
            <div className="flex items-center gap-3 cursor-pointer">
              <img src={p.photoUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150'} alt={p.name} className="h-9 w-9 rounded-full object-cover border border-slate-200 dark:border-slate-700" />
              <div>
                <div className="font-semibold text-sm text-slate-900 dark:text-white group-hover:text-brand-600 transition-colors">{p.name}</div>
                <div className="text-[10px] font-mono text-slate-500 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded inline-block mt-1">{p.regNo}</div>
              </div>
            </div>
          </td>
          <td className="px-5 py-3">
            <div className="text-xs text-slate-600 dark:text-slate-300 flex flex-col gap-0.5">
              <span className="font-mono">{p.phone}</span>
              <span className="text-[10px] text-slate-400 truncate max-w-[120px]">{p.email || '—'}</span>
            </div>
          </td>
          <td className="px-5 py-3">
            <div className="text-xs text-slate-600 dark:text-slate-300">
              {p.age}y • {p.gender} {p.bloodGroup ? <span className="font-bold text-danger-500 ml-1">• {p.bloodGroup}</span> : ''}
            </div>
          </td>
          <td className="px-5 py-3 text-right">
            <div className="text-xs font-mono font-medium text-slate-900 dark:text-white">{(p.outstandingBalance || 0).toLocaleString('en-IN')}</div>
          </td>
          <td className="px-5 py-3 text-right">
            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${p.status === 'Active' || !p.status ? 'bg-success-50 text-success-700 dark:bg-success-950/40 dark:text-success-400' : 'bg-danger-50 text-danger-700 dark:bg-danger-950/40 dark:text-danger-400'}`}>
              {p.status || 'Active'}
            </span>
          </td>
          <td className="px-5 py-3 text-right">
            <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              {showTrash ? (
                <button onClick={(e) => { e.stopPropagation(); handleRestorePatient(p); }} className="premium-button btn-secondary px-2 py-1 text-[10px]">Restore</button>
              ) : (
                <>
                  <button onClick={(e) => { e.stopPropagation(); handleSelectPatient(p); }} className="p-1.5 text-slate-400 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-900/30 rounded-lg transition-colors"><Edit2 className="w-4 h-4" /></button>
                  <button onClick={(e) => { e.stopPropagation(); handleDeletePatient(p); }} className="p-1.5 text-slate-400 hover:text-danger-600 hover:bg-danger-50 dark:hover:bg-danger-900/30 rounded-lg transition-colors"><Trash2 className="w-4 h-4" /></button>
                </>
              )}
            </div>
          </td>
        </tr>
      ))}
    </tbody>
  </table>
</div>
) : (

              <EmptyState
                icon={AlertTriangle}
                title="No Folders Match Search"
                description="No patient medical records match your specified filter options or search string."
                actionLabel="Reset Search Filters"
                onAction={() => {
                  setSearchQuery('');
                  setSelectedStatusFilter('all');
                  setSelectedTagFilter('all');
                }}
              />
            )}
          </div>

        </div>
      )}

      {/* Patient Profile View */}
      {viewMode === 'profile' && selectedPatient && (
        <PatientProfileView
          patient={selectedPatient}
          onBack={() => {
            setSelectedPatient(null);
            setViewMode('list');
          }}
          onUpdate={(updatedPatient) => {
            setSelectedPatient(updatedPatient);
            // Refresh main patient lists state
            setPatients(dbService.getPatients());
          }}
        />
      )}

      {/* Patient Registration form (create or edit) */}
      {(viewMode === 'register' || viewMode === 'edit') && (
        <PatientRegistrationForm
          editPatient={viewMode === 'edit' ? selectedPatient || undefined : undefined}
          onClose={() => {
            setSelectedPatient(null);
            setViewMode('list');
          }}
          onSuccess={(newOrUpdatedPatient) => {
            setPatients(dbService.getPatients());
            setSelectedPatient(newOrUpdatedPatient);
            setViewMode('profile');
          }}
        />
      )}

      {/* Custom Confirmation Modal */}
      <ConfirmationDialog
        isOpen={deleteConfirmOpen}
        title="Delete Patient Record"
        message={`Are you absolutely sure you want to permanently delete the medical profile of ${patientToDelete?.name} (${patientToDelete?.regNo})? This action will wipe their EHR logs and billing ledger from CareOS compliance. This action cannot be undone.`}
        confirmLabel="Wipe Record"
        cancelLabel="Keep Record"
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setDeleteConfirmOpen(false);
          setPatientToDelete(null);
        }}
        isDangerous={true}
      />

    </motion.div>
  );
}
