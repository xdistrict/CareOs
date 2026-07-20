/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import { ToastProvider, useToast } from './contexts/ToastContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import ErrorBoundary from './components/ErrorBoundary';
import ConfigurationError from './components/ConfigurationError';

import { Plus, UserPlus, Calendar, CreditCard, Clipboard, FlaskConical, ShieldAlert, WifiOff } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';


import Sidebar from './components/Sidebar';
import TopNavbar from './components/TopNavbar';
import AuthView from './components/AuthView';
import PracticeSetupWizard from './components/PracticeSetupWizard';
import ToastContainer from './components/Toast';
import GlobalSearch from './components/GlobalSearch';
import QuickActionModals from './components/QuickActionModals';

// Views
import DashboardOverview from './components/DashboardOverview';
import PatientsManagement from './components/PatientsManagement';
import DatabaseSchemaView from './components/DatabaseSchemaView';
import SystemHealthView from './components/SystemHealthView';
import AuditLogsView from './components/AuditLogsView';
import SystemSettingsView from './components/SystemSettingsView';
import BillingManagement from './components/BillingManagement';
import InventoryManagement from './components/InventoryManagement';
import LaboratoryManagement from './components/LaboratoryManagement';
import CareOSAI from './components/CareOSAI';
import SuperAdminConsole from './components/SuperAdminConsole';

function AppContent() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState('overview');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  
  // Floating Action Button expanded state
  const [isFabOpen, setIsFabOpen] = useState(false);
  const [activeModal, setActiveModal] = useState<'patient' | 'appointment' | 'invoice' | 'prescription' | 'lab' | 'claim' | null>(null);
  const [isAiOpen, setIsAiOpen] = useState(false);

  // Network connection listeners
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      showToast("Network restored. Database and CareOS AI services re-established.", "success");
    };
    const handleOffline = () => {
      setIsOnline(false);
      showToast("Network lost. CareOS is running in Offline-Safe clinical mode.", "warning");
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [showToast]);

  // Robust Navigation Guard: syncs activeTab & URL based on auth state
  useEffect(() => {
    if (user) {
      if (user.role === 'Admin' && activeTab === 'overview') {
        setActiveTab('superadmin');
        window.history.replaceState({}, '', '/superadmin');
      } else {
        const route = activeTab === 'overview' ? 'dashboard' : activeTab;
        window.history.replaceState({}, '', `/${route}`);
      }
    } else {
      window.history.replaceState({}, '', '/login');
    }
  }, [user, activeTab]);

  // Listen to automated custom events from AI Copilot
  useEffect(() => {
    const handleOpenModal = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail && customEvent.detail.type) {
        setActiveModal(customEvent.detail.type);
      }
    };

    const handleChangeTab = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail && customEvent.detail.tabId) {
        setActiveTab(customEvent.detail.tabId);
      }
    };

    window.addEventListener('careos-open-modal', handleOpenModal);
    window.addEventListener('careos-change-tab', handleChangeTab);

    return () => {
      window.removeEventListener('careos-open-modal', handleOpenModal);
      window.removeEventListener('careos-change-tab', handleChangeTab);
    };
  }, []);

  // Monitor global hotkey triggers (Cmd+K, N for Register Patient, A for Appointment, Escape to Close)
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const activeEl = document.activeElement;
      const isTyping = activeEl && (
        activeEl.tagName === 'INPUT' || 
        activeEl.tagName === 'TEXTAREA' || 
        (activeEl as HTMLElement).isContentEditable
      );

      // Escape is always available to close active overlays
      if (e.key === 'Escape') {
        if (isSearchOpen) {
          e.preventDefault();
          setIsSearchOpen(false);
          return;
        }
        if (activeModal) {
          e.preventDefault();
          setActiveModal(null);
          return;
        }
        if (isAiOpen) {
          e.preventDefault();
          setIsAiOpen(false);
          return;
        }
      }

      if (isTyping) return;

      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(true);
      } else if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        setActiveModal('patient');
      } else if (e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        setActiveModal('appointment');
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchOpen, activeModal, isAiOpen]);

  // Safeguard role tab visibility changes on role switching
  useEffect(() => {
    if (!user) return;
    
    // If the active tab is protected and the new role doesn't have permissions,
    // gracefully route them back to the safe Overview page.
    const protectedSchemaTabs = ['schema', 'health'];
    if (protectedSchemaTabs.includes(activeTab) && !['Admin', 'Clinic Owner'].includes(user.role)) {
      setActiveTab('overview');
    }

    const accountantTabs = ['audits', 'settings'];
    if (accountantTabs.includes(activeTab) && !['Admin', 'Clinic Owner', 'Accountant'].includes(user.role)) {
      setActiveTab('overview');
    }
  }, [user, activeTab]);

  // Route components dispatcher
  const renderActiveView = () => {
    
    const View = () => {
      switch (activeTab) {
        
      case 'superadmin':
        return <SuperAdminConsole />;
      case 'patients':
        return <PatientsManagement />;
      case 'billing':
        return <BillingManagement />;
      case 'inventory':
        return <InventoryManagement />;
      case 'laboratory':
        return <LaboratoryManagement />;
      case 'schema':
        return <DatabaseSchemaView />;
      case 'health':
        return <SystemHealthView />;
      case 'audits':
        return <AuditLogsView />;
      case 'settings':
        return <SystemSettingsView />;
      case 'overview':
      default:
        return <DashboardOverview />;
    
      }
    };
    return (
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="w-full h-full"
        >
          {View()}
        </motion.div>
      </AnimatePresence>
    );
    
  };

  // Unauthenticated screen
  if (!user) {
    return (
      <div className="w-full h-full min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-150">
        <AuthView />
        <ToastContainer />
      </div>
    );
  }

  // Clinic onboarding gate for new practices
  if (user.clinicId === null && user.role !== 'Admin') {
    return (
      <div className="w-full h-full min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-150 flex items-center justify-center p-4">
        <PracticeSetupWizard />
        <ToastContainer />
      </div>
    );
  }

  // Authenticated Dashboard Layout Shell
  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans transition-colors duration-150">
      
      {/* Sidebar - adaptable to collapsable actions & mobile toggling */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        isCollapsed={isSidebarCollapsed}
      />

      {/* Main Viewport panel */}
      <div className="flex flex-col flex-grow h-full min-w-0 overflow-hidden relative">
        
        {/* Top Navbar Header */}
        <TopNavbar
          onOpenSearch={() => setIsSearchOpen(true)}
          toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          isSidebarCollapsed={isSidebarCollapsed}
          toggleSidebarCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          activeTab={activeTab}
          toggleAiCopilot={() => setIsAiOpen(!isAiOpen)}
        />

        {!isOnline && (
          <div className="bg-amber-500 text-white px-6 py-2.5 flex items-center justify-between gap-4 font-sans text-xs font-semibold shadow-inner">
            <div className="flex items-center gap-2">
              <WifiOff className="h-4 w-4 animate-pulse" />
              <span>Offline Mode: Operating with secure local clinical state. Core AI functions and real-time syncing will automatically resume when connection is recovered.</span>
            </div>
            <button 
              onClick={() => {
                setIsOnline(navigator.onLine);
                if (navigator.onLine) {
                  showToast("Connection re-established.", "success");
                } else {
                  showToast("Still disconnected. Running internal diagnostics...", "info");
                }
              }}
              className="px-2.5 py-1 bg-white/20 hover:bg-white/30 rounded text-[11px] font-bold uppercase transition-colors tracking-wide cursor-pointer"
            >
              Retry Sync
            </button>
          </div>
        )}

        {/* Dynamic scrollable screen body */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6 md:p-8 xl:p-10 pb-28 md:pb-32 relative">
          <div className="max-w-[1440px] xl:max-w-[1680px] 2xl:max-w-[1880px] mx-auto w-full">
            {renderActiveView()}
          </div>
        </main>

        {/* Floating Action Button */}
        <div className="fixed bottom-4 sm:bottom-6 right-4 sm:right-6 z-30 flex flex-col items-end gap-2.5 font-sans pb-[env(safe-area-inset-bottom)] pr-[env(safe-area-inset-right)]">
          {isFabOpen && (
            <div className="flex flex-col items-end gap-2 mb-1">
              {[
                { label: 'Register Patient', icon: UserPlus, color: 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100', type: 'patient' as const },
                { label: 'Book Appointment', icon: Calendar, color: 'bg-emerald-600 hover:bg-emerald-700', type: 'appointment' as const },
                { label: 'Create Invoice', icon: CreditCard, color: 'bg-blue-600 hover:bg-blue-700', type: 'invoice' as const },
                { label: 'Add Prescription', icon: Clipboard, color: 'bg-violet-600 hover:bg-violet-700', type: 'prescription' as const },
                { label: 'Order Lab Test', icon: FlaskConical, color: 'bg-amber-600 hover:bg-amber-700', type: 'lab' as const },
                { label: 'Insurance Claim', icon: ShieldAlert, color: 'bg-rose-600 hover:bg-rose-700', type: 'claim' as const },
              ].map((act, i) => {
                const Icon = act.icon;
                return (
                  <button
                    key={i}
                    onClick={() => {
                      setActiveModal(act.type);
                      setIsFabOpen(false);
                    }}
                    className="flex items-center gap-2.5 px-3 py-3 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/50 dark:border-slate-800/50 rounded-xl shadow-md text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50/50 dark:hover:bg-slate-800/50 cursor-pointer transition-all duration-150 transform hover:-translate-y-0.5"
                  >
                    <span className="font-sans text-[11px]">{act.label}</span>
                    <div className={`p-1.5 rounded-lg text-white ${act.color}`}>
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* FAB Toggle Button */}
          <button
            onClick={() => setIsFabOpen(!isFabOpen)}
            className={`h-12 w-12 rounded-full flex items-center justify-center shadow-lg shadow-slate-900/10 dark:shadow-black/20 hover:scale-105 transition-all duration-200 cursor-pointer ${
              isFabOpen ? 'bg-slate-800 dark:bg-slate-700 rotate-45' : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100'
            }`}
            title="CareOS Quick Tools"
          >
            <Plus className="h-6 w-6" />
          </button>
        </div>

      </div>

      {/* Stateful Alerts Toast Banner */}
      <ToastContainer />

      {/* Global Cmd+K Search modal panel */}
      <GlobalSearch
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onNavigate={(tabId) => setActiveTab(tabId)}
      />

      {/* Quick Action Dialog Modals */}
      {activeModal && (
        <QuickActionModals
          isOpen={!!activeModal}
          onClose={() => setActiveModal(null)}
          type={activeModal}
        />
      )}

      {/* CareOS AI Copilot Drawer */}
      <CareOSAI
        isOpen={isAiOpen}
        onClose={() => setIsAiOpen(false)}
        activePatientId={null}
      />

    </div>
  );
}

export default function App() {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
  
  const missingUrl = !url;
  const missingKey = !key;
  const invalidUrl = url && !url.startsWith('https://');
  const invalidKey = key && key.length < 20;

  if (missingUrl || missingKey || invalidUrl || invalidKey) {
    return <ConfigurationError missingUrl={missingUrl} missingKey={missingKey} invalidUrl={invalidUrl} invalidKey={invalidKey} />;
  }

  return (
    <ErrorBoundary>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <AppContent />
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
