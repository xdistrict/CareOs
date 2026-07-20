/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, ChangeEvent } from 'react';
import { motion } from 'motion/react';
import {
  ShieldAlert, Activity, Server, Users, CreditCard, Layers, History, Settings,
  Volume2, ShieldCheck, Download, Upload, Plus, Edit, Trash2, Search, Filter,
  Mail, Key, Check, X, RefreshCw, AlertTriangle, AlertCircle, MessageSquare,
  FileText, Globe, ToggleLeft, ToggleRight, Laptop, Bell, Database, Lock, Play
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { getErrorLogs, clearErrorLogs, logError, ErrorLog } from '../lib/errorLogger';

export interface SystemBackup {
  id: string;
  name: string;
  size: string;
  status: 'completed' | 'failed';
  type: 'automatic' | 'manual';
  createdAt: string;
}

// --- TYPES & INTERFACES ---
interface Practice {
  id: string;
  name: string;
  type: 'Clinic' | 'Diagnostic Center' | 'Pathology Lab' | 'Physiotherapy Center';
  status: 'Active' | 'Suspended' | 'Trial' | 'Inactive';
  plan: 'Free Trial' | 'Basic' | 'Professional' | 'Enterprise';
  email: string;
  phone: string;
  ownerName: string;
  createdAt: string;
  expiryDate: string;
}

interface PlatformUser {
  id: string;
  email: string;
  fullName: string;
  role: string;
  practiceId: string | null;
  status: 'Active' | 'Inactive' | 'Suspended';
  createdAt: string;
  roleHistory: string[];
}

interface RoleDefinition {
  id: string;
  name: string;
  description: string;
  isCustom: boolean;
  permissions: { [key: string]: boolean };
}

interface SupportTicket {
  id: string;
  title: string;
  practiceName: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  status: 'Open' | 'In Progress' | 'Resolved' | 'Closed';
  assignedTo: string;
  createdAt: string;
  replies: { sender: string; message: string; timestamp: string }[];
}

interface ApiKey {
  id: string;
  name: string;
  key: string;
  status: 'Active' | 'Revoked';
  rateLimit: number;
  createdAt: string;
}

interface Webhook {
  id: string;
  url: string;
  events: string[];
  status: 'Active' | 'Inactive';
}

interface BroadcastAnnouncement {
  id: string;
  title: string;
  message: string;
  urgency: 'Info' | 'Warning' | 'Critical';
  target: 'All' | 'Practices' | 'Roles';
  createdAt: string;
}

// --- INITIAL SEED SEEDERS ---
const SEED_PRACTICES: Practice[] = [
  { id: 'p-1', name: 'Metro Cardiology & Wellness Center', type: 'Clinic', status: 'Active', plan: 'Professional', email: 'contact@metrocardio.org', phone: '+91 98765 43210', ownerName: 'Elena Rostova', createdAt: '2025-01-10', expiryDate: '2027-01-10' },
  { id: 'p-2', name: 'Aura Dental & Maxillofacial Care', type: 'Clinic', status: 'Active', plan: 'Free Trial', email: 'hello@auradental.com', phone: '+1 (512) 555-0145', ownerName: 'Dr. Michael Vance', createdAt: '2026-06-15', expiryDate: '2026-07-15' },
  { id: 'p-3', name: 'Precision Pathology Labs', type: 'Pathology Lab', status: 'Active', plan: 'Enterprise', email: 'ops@precisionlabs.in', phone: '+91 91234 56789', ownerName: 'Dr. Henry Wu', createdAt: '2025-03-01', expiryDate: '2028-03-01' },
  { id: 'p-4', name: 'CorePhysio Rehab Center', type: 'Physiotherapy Center', status: 'Suspended', plan: 'Basic', email: 'info@corephysiorehab.com', phone: '+91 98111 22233', ownerName: 'Markus Vance', createdAt: '2025-09-12', expiryDate: '2026-09-12' },
];

const SEED_USERS: PlatformUser[] = [
  { id: 'u-1', email: 'admin@careos.com', fullName: 'Dr. Sarah Jenkins', role: 'Admin', practiceId: null, status: 'Active', createdAt: '2024-12-01', roleHistory: ['System Admin Assigned (2024-12-01)'] },
  { id: 'u-2', email: 'elena@metrocardio.org', fullName: 'Elena Rostova', role: 'Clinic Owner', practiceId: 'p-1', status: 'Active', createdAt: '2025-01-10', roleHistory: ['Owner Privileges Delegated (2025-01-10)'] },
  { id: 'u-3', email: 'alex@metrocardio.org', fullName: 'Dr. Alexander Mercer', role: 'Doctor', practiceId: 'p-1', status: 'Active', createdAt: '2025-01-12', roleHistory: ['Practitioner Role Appointed (2025-01-12)'] },
  { id: 'u-4', email: 'claire@metrocardio.org', fullName: 'Claire Redfield', role: 'Receptionist', practiceId: 'p-1', status: 'Active', createdAt: '2025-01-15', roleHistory: ['Reception Desk Privileges Granted (2025-01-15)'] },
];

const SEED_ROLES: RoleDefinition[] = [
  { id: 'r-1', name: 'Admin', description: 'Complete system orchestration, billing setup and custom database mapping.', isCustom: false, permissions: { billing: true, inventory: true, clinical: true, ai: true, integrations: true, backup: true } },
  { id: 'r-2', name: 'Doctor', description: 'Unrestricted health chart documentation, prescriptions and lab requests.', isCustom: false, permissions: { billing: false, inventory: false, clinical: true, ai: true, integrations: false, backup: false } },
  { id: 'r-3', name: 'Receptionist', description: 'Patient booking registers, simple invoice creations and scheduling.', isCustom: false, permissions: { billing: true, inventory: false, clinical: false, ai: false, integrations: false, backup: false } },
  { id: 'r-4', name: 'Lab Technician', description: 'Manage clinical pathology queues, sample records and imaging file uploads.', isCustom: false, permissions: { billing: false, inventory: true, clinical: false, ai: false, integrations: false, backup: false } },
];

const SEED_TICKETS: SupportTicket[] = [
  { id: 'tk-101', title: 'Payment Settlement Delay', practiceName: 'Metro Cardiology', priority: 'High', status: 'Open', assignedTo: 'Agent Support (Alpha)', createdAt: '2026-07-07', replies: [{ sender: 'Elena Rostova', message: 'The gateway failed to reconcile the last three razorpay deposits.', timestamp: '2026-07-07 14:02' }] },
  { id: 'tk-102', title: 'Gemini Copilot Latency Spikes', practiceName: 'Precision Pathology Labs', priority: 'Medium', status: 'In Progress', assignedTo: 'Platform Dev (Omega)', createdAt: '2026-07-08', replies: [{ sender: 'Dr. Henry Wu', message: 'Custom summaries are taking up to 12 seconds instead of sub-second responses.', timestamp: '2026-07-08 09:15' }] },
];

export default function SuperAdminConsole() {
  const { logAction } = useAuth();
  
  // Console state tabs
  const [activeSubTab, setActiveSubTab] = useState<'dashboard' | 'practices' | 'users' | 'roles' | 'saas' | 'modules' | 'security' | 'announcements' | 'tickets' | 'backup' | 'api' | 'settings'>('dashboard');

  // Datastores backed by LocalStorage
  const [practices, setPractices] = useState<Practice[]>(() => {
    const saved = localStorage.getItem('careos-sa-practices');
    return saved ? JSON.parse(saved) : SEED_PRACTICES;
  });
  
  const [users, setUsers] = useState<PlatformUser[]>(() => {
    const saved = localStorage.getItem('careos-sa-users');
    return saved ? JSON.parse(saved) : SEED_USERS;
  });

  const [roles, setRoles] = useState<RoleDefinition[]>(() => {
    const saved = localStorage.getItem('careos-sa-roles');
    return saved ? JSON.parse(saved) : SEED_ROLES;
  });

  const [tickets, setTickets] = useState<SupportTicket[]>(() => {
    const saved = localStorage.getItem('careos-sa-tickets');
    return saved ? JSON.parse(saved) : SEED_TICKETS;
  });

  const [apiKeys, setApiKeys] = useState<ApiKey[]>(() => {
    const saved = localStorage.getItem('careos-sa-apikeys');
    if (saved) return JSON.parse(saved);
    const initialKeys: ApiKey[] = [];
    localStorage.setItem('careos-sa-apikeys', JSON.stringify(initialKeys));
    return initialKeys;
  });

  const [webhooks, setWebhooks] = useState<Webhook[]>(() => {
    const saved = localStorage.getItem('careos-sa-webhooks');
    if (saved) return JSON.parse(saved);
    const initialWebhooks: Webhook[] = [];
    localStorage.setItem('careos-sa-webhooks', JSON.stringify(initialWebhooks));
    return initialWebhooks;
  });

  const [announcements, setAnnouncements] = useState<BroadcastAnnouncement[]>(() => {
    const saved = localStorage.getItem('careos-sa-announcements');
    if (saved) return JSON.parse(saved);
    const initialAnnouncements: BroadcastAnnouncement[] = [];
    localStorage.setItem('careos-sa-announcements', JSON.stringify(initialAnnouncements));
    return initialAnnouncements;
  });

  // System settings
  const [sysSettings, setSysSettings] = useState(() => {
    const saved = localStorage.getItem('careos-sa-settings');
    if (saved) return JSON.parse(saved);
    const defaults = {
      platformName: 'CareOS Health Matrix',
      logoUrl: '',
      themeMode: 'light',
      defaultLanguage: 'English',
      maintenanceMode: false,
      smsTemplate: 'CareOS Alert: {message}',
      emailTemplate: '<h3>CareOS Notification</h3><p>{message}</p>',
      pwdComplexity: 'High',
      sessionTimeout: 30 // minutes
    };
    localStorage.setItem('careos-sa-settings', JSON.stringify(defaults));
    return defaults;
  });

  // Global platform module control
  const [platformModules, setPlatformModules] = useState<{ [key: string]: boolean }>(() => {
    const saved = localStorage.getItem('careos-sa-modules');
    if (saved) return JSON.parse(saved);
    const initial = {
      ai: true,
      voice: true,
      insurance: true,
      laboratory: true,
      inventory: true,
      billing: true,
      reports: true
    };
    localStorage.setItem('careos-sa-modules', JSON.stringify(initial));
    return initial;
  });

  // Dynamic system health simulation state
  const [health, setHealth] = useState({ cpu: 12, ram: 4.2, uptime: 99.98, apiLat: 42 });
  const [errorLogs, setErrorLogs] = useState<ErrorLog[]>(() => getErrorLogs());

  useEffect(() => {
    const handleLoggedError = () => {
      setErrorLogs(getErrorLogs());
    };
    window.addEventListener('careos-error-logged', handleLoggedError);
    return () => {
      window.removeEventListener('careos-error-logged', handleLoggedError);
    };
  }, []);

  const handleSimulateError = (type: 'frontend' | 'api' | 'database' | 'auth', message: string) => {
    logError(type, message, new Error().stack, undefined, undefined, true);
  };

  useEffect(() => {
    // Save state helper
    localStorage.setItem('careos-sa-practices', JSON.stringify(practices));
  }, [practices]);

  useEffect(() => {
    localStorage.setItem('careos-sa-users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('careos-sa-roles', JSON.stringify(roles));
  }, [roles]);

  useEffect(() => {
    localStorage.setItem('careos-sa-tickets', JSON.stringify(tickets));
  }, [tickets]);

  // Simulate server health shifts slightly over time
  useEffect(() => {
    const interval = setInterval(() => {
      setHealth({
        cpu: Math.max(5, Math.min(95, Math.round(10 + Math.random() * 8))),
        ram: parseFloat((4.0 + Math.random() * 0.4).toFixed(1)),
        uptime: 99.98,
        apiLat: Math.round(35 + Math.random() * 15)
      });
    }, 12000);
    return () => clearInterval(interval);
  }, []);

  // --- PRACTICE CRUD MODALS/CONTROLS ---
  const [practiceForm, setPracticeForm] = useState<Partial<Practice> | null>(null);
  const [isAddingPractice, setIsAddingPractice] = useState(false);
  const [searchPractice, setSearchPractice] = useState('');
  const [filterType, setFilterType] = useState<string>('All');

  // --- USER CRUD CONTROLS ---
  const [userForm, setUserForm] = useState<Partial<PlatformUser> | null>(null);
  const [searchUser, setSearchUser] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');

  // --- CUSTOM ROLE GENERATOR ---
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleDesc, setNewRoleDesc] = useState('');
  const [newRolePerms, setNewRolePerms] = useState({ billing: false, inventory: false, clinical: false, ai: false, integrations: false, backup: false });

  // --- BROADCATER FORM ---
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastMsg, setBroadcastMsg] = useState('');
  const [broadcastUrgency, setBroadcastUrgency] = useState<'Info' | 'Warning' | 'Critical'>('Info');

  // --- ACTIVE CHAT SUPPORT ---
  const [activeTicket, setActiveTicket] = useState<SupportTicket | null>(null);
  const [ticketReply, setTicketReply] = useState('');

  // --- API KEY GENERATOR ---
  const [newKeyName, setNewKeyName] = useState('');

  // --- WEBHOOK BUILDER ---
  const [newWhUrl, setNewWhUrl] = useState('');

  // Save modules toggle helper
  const handleToggleModule = (key: string) => {
    const updated = { ...platformModules, [key]: !platformModules[key] };
    setPlatformModules(updated);
    localStorage.setItem('careos-sa-modules', JSON.stringify(updated));
    // Trigger custom event for reactivity across tabs
    window.dispatchEvent(new CustomEvent('careos-modules-updated', { detail: updated }));
    logAction('PLATFORM_MODULE_TOGGLE', 'Module', `Platform feature module '${key}' toggled to ${!platformModules[key]}`);
  };

  // Safe practices manipulation
  const handleSavePractice = () => {
    if (!practiceForm?.name) return;
    
    if (practiceForm.id) {
      // Edit mode
      setPractices(prev => prev.map(p => p.id === practiceForm.id ? { ...p, ...practiceForm } as Practice : p));
      logAction('PRACTICE_UPDATE', 'Practice', `Practice info updated for ${practiceForm.name}`);
    } else {
      // Add mode
      const newP: Practice = {
        id: `p-${Date.now()}`,
        name: practiceForm.name,
        type: practiceForm.type || 'Clinic',
        status: 'Active',
        plan: practiceForm.plan || 'Free Trial',
        email: practiceForm.email || 'noreply@careos.com',
        phone: practiceForm.phone || '',
        ownerName: practiceForm.ownerName || 'Unknown Owner',
        createdAt: new Date().toISOString().split('T')[0],
        expiryDate: new Date(Date.now() + 30 * 24 * 3600000).toISOString().split('T')[0]
      };
      setPractices(prev => [newP, ...prev]);
      logAction('PRACTICE_PROVISION', 'Practice', `Newly provisioned practice: ${practiceForm.name}`);
    }
    setPracticeForm(null);
    setIsAddingPractice(false);
  };

  // Soft delete / Delete
  const handleDeletePractice = (id: string, name: string) => {
    setPractices(prev => prev.map(p => p.id === id ? { ...p, status: 'Inactive' } as Practice : p));
    logAction('PRACTICE_DEACTIVATION', 'Practice', `Soft deleted/Deactivated practice: ${name}`);
  };

  const handleTogglePracticeStatus = (id: string, current: string) => {
    const nextStatus: Practice['status'] = current === 'Active' ? 'Suspended' : 'Active';
    setPractices(prev => prev.map(p => p.id === id ? { ...p, status: nextStatus } : p));
    logAction('PRACTICE_STATUS_CHANGE', 'Practice', `Practice ID: ${id} status altered to ${nextStatus}`);
  };

  // User Actions
  const handleToggleUserStatus = (id: string, name: string, current: string) => {
    const nextS: PlatformUser['status'] = current === 'Active' ? 'Suspended' : 'Active';
    setUsers(prev => prev.map(u => u.id === id ? { ...u, status: nextS } : u));
    logAction('USER_STATUS_CHANGE', 'User', `User status for '${name}' toggled to ${nextS}`);
  };

  const handleResetUserPassword = (email: string) => {
    alert(`Reset password email sent to ${email}. System security protocol initiated.`);
    logAction('SECURITY_CRED_RESET', 'User', `Dispatched automated password reset token instructions to ${email}`);
  };

  // Custom Role addition
  const handleCreateCustomRole = () => {
    if (!newRoleName) return;
    const newR: RoleDefinition = {
      id: `r-${Date.now()}`,
      name: newRoleName,
      description: newRoleDesc || 'Custom configured role level.',
      isCustom: true,
      permissions: newRolePerms
    };
    setRoles(prev => [...prev, newR]);
    setNewRoleName('');
    setNewRoleDesc('');
    setNewRolePerms({ billing: false, inventory: false, clinical: false, ai: false, integrations: false, backup: false });
    logAction('ROLE_CREATE', 'Role', `Configured new platform privilege role: ${newRoleName}`);
  };

  const handleCloneRole = (role: RoleDefinition) => {
    const cloned: RoleDefinition = {
      id: `r-${Date.now()}`,
      name: `${role.name} (Clone)`,
      description: `Cloned replica of ${role.name}.`,
      isCustom: true,
      permissions: { ...role.permissions }
    };
    setRoles(prev => [...prev, cloned]);
    logAction('ROLE_CLONE', 'Role', `Duplicated privileges layout from ${role.name}`);
  };

  // Backups export / trigger
  const [backups, setBackups] = useState<SystemBackup[]>(() => {
    const saved = localStorage.getItem('careos-sa-backups');
    if (saved) return JSON.parse(saved);
    const initial: SystemBackup[] = [];
    localStorage.setItem('careos-sa-backups', JSON.stringify(initial));
    return initial;
  });

  const handleTriggerBackup = () => {
    const stateObj = {
      practices,
      users,
      roles,
      tickets,
      apiKeys,
      webhooks,
      announcements,
      sysSettings,
      platformModules
    };
    const blob = new Blob([JSON.stringify(stateObj, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CareOS_Platform_Backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();

    const newB: SystemBackup = {
      id: `b-${Date.now()}`,
      name: `Manual_System_Export_${new Date().toISOString().split('T')[0]}.json`,
      size: `${(blob.size / 1024).toFixed(2)} KB`,
      status: 'completed',
      type: 'manual',
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };
    const updated = [newB, ...backups];
    setBackups(updated);
    localStorage.setItem('careos-sa-backups', JSON.stringify(updated));
    logAction('SYSTEM_BACKUP_GENERATION', 'Database', 'Triggered full relational state backup file compilation & download.');
  };

  // Restore via JSON Upload
  const handleRestoreBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed.practices && parsed.users && parsed.roles) {
          setPractices(parsed.practices);
          setUsers(parsed.users);
          setRoles(parsed.roles);
          if (parsed.sysSettings) setSysSettings(parsed.sysSettings);
          if (parsed.platformModules) setPlatformModules(parsed.platformModules);
          alert('CareOS Core platform state successfully restored. Integrity loops verified.');
          logAction('SYSTEM_RESTORE', 'Database', `Full system restore verified and completed from client backup '${file.name}'`);
        } else {
          alert('Invalid backup schema file structure. Missing core collections.');
        }
      } catch (err) {
        alert('Failed parsing system backup file. Corrupt JSON detected.');
      }
    };
    reader.readAsText(file);
  };

  // Announcement Broadcast
  const handleDispatchAnnouncement = () => {
    if (!broadcastTitle || !broadcastMsg) return;
    const newAnn: BroadcastAnnouncement = {
      id: `ann-${Date.now()}`,
      title: broadcastTitle,
      message: broadcastMsg,
      urgency: broadcastUrgency,
      target: 'All',
      createdAt: new Date().toISOString().split('T')[0]
    };
    const updated = [newAnn, ...announcements];
    setAnnouncements(updated);
    localStorage.setItem('careos-sa-announcements', JSON.stringify(updated));
    setBroadcastTitle('');
    setBroadcastMsg('');
    logAction('ANNOUNCEMENT_BROADCAST', 'Communications', `Dispatched warning alerts globally to all active sessions: ${broadcastTitle}`);
  };

  // Support replies
  const handleSendTicketReply = () => {
    if (!ticketReply || !activeTicket) return;
    const updated = tickets.map(t => {
      if (t.id === activeTicket.id) {
        return {
          ...t,
          status: 'In Progress' as const,
          replies: [...t.replies, { sender: 'System Super Admin', message: ticketReply, timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16) }]
        };
      }
      return t;
    });
    setTickets(updated);
    const matched = updated.find(t => t.id === activeTicket.id);
    if (matched) setActiveTicket(matched);
    setTicketReply('');
    logAction('SUPPORT_TICKET_REPLY', 'Support Center', `Super Admin sent helpdesk reply for ticket ID: ${activeTicket.id}`);
  };

  // API Management
  const handleGenerateApiKey = () => {
    if (!newKeyName) return;
    const keyChars = 'sk_live_care_09f3j' + Math.random().toString(36).substring(2, 15);
    const newK: ApiKey = {
      id: `key-${Date.now()}`,
      name: newKeyName,
      key: keyChars,
      status: 'Active',
      rateLimit: 120,
      createdAt: new Date().toISOString().split('T')[0]
    };
    setApiKeys([...apiKeys, newK]);
    setNewKeyName('');
    logAction('API_KEY_GENERATION', 'Integrations', `Generated system token authorization key: '${newKeyName}'`);
  };

  const handleRevokeApiKey = (id: string, name: string) => {
    setApiKeys(prev => prev.map(k => k.id === id ? { ...k, status: 'Revoked' } : k));
    logAction('API_KEY_REVOCATION', 'Integrations', `Revoked token access rights for key '${name}'`);
  };

  // Webhooks
  const handleCreateWebhook = () => {
    if (!newWhUrl) return;
    const newW: Webhook = {
      id: `wh-${Date.now()}`,
      url: newWhUrl,
      events: ['patient.created', 'billing.finalized'],
      status: 'Active'
    };
    setWebhooks([...webhooks, newW]);
    setNewWhUrl('');
    logAction('WEBHOOK_PROVISION', 'Integrations', `Registered global event listener URL: '${newWhUrl}'`);
  };

  const handleToggleWebhook = (id: string, current: string) => {
    const next = current === 'Active' ? 'Inactive' : 'Active';
    setWebhooks(prev => prev.map(w => w.id === id ? { ...w, status: next } : w));
  };

  // Simulated Report Exporter (Simulates downloading beautiful Reports)
  const handleExportSystemReport = (type: string, format: 'CSV' | 'Excel' | 'PDF') => {
    let csvContent = '';
    if (type === 'practices') {
      csvContent = 'Practice ID,Practice Name,Type,SaaS Tier,Status,Created At\n' +
        practices.map(p => `"${p.id}","${p.name}","${p.type}","${p.plan}","${p.status}","${p.createdAt}"`).join('\n');
    } else if (type === 'revenue') {
      csvContent = 'Month,Subscriptions,Add-Ons,Transactional Fees,Total Revenue (INR)\n' +
        'April,850000,120000,45000,1015000\nMay,920000,140000,52000,1112000\nJune,1040000,180000,61000,1281000\nJuly,1180000,210000,72000,1462000';
    } else {
      csvContent = 'Metric Name,Current Reading,Status,Platform Peak Threshold\n' +
        `Uptime,${health.uptime}%,Active,100%\nCPU Load,${health.cpu}%,Normal,90%\nRAM Allocated,${health.ram} GB,Stable,16.0 GB\nResponse Latency,${health.apiLat}ms,Excellent,150ms`;
    }

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CareOS_Platform_${type}_Report_${new Date().toISOString().split('T')[0]}.${String(format || '').toLowerCase()}`;
    a.click();
    logAction('REPORT_COMPILED_DOWNLOAD', 'Reports', `Generated and downloaded platform health / revenue compiled data sheet in ${format} format.`);
  };

  // Dynamic filter lists
  const filteredPractices = practices.filter(p => {
    const matchesSearch = String(p.name || '').toLowerCase().includes(String(searchPractice || '').toLowerCase()) || String(p.ownerName || '').toLowerCase().includes(String(searchPractice || '').toLowerCase());
    const matchesType = filterType === 'All' || p.type === filterType;
    return matchesSearch && matchesType;
  });

  const filteredUsers = users.filter(u => {
    const matchesSearch = String(u.fullName || '').toLowerCase().includes(String(searchUser || '').toLowerCase()) || String(u.email || '').toLowerCase().includes(String(searchUser || '').toLowerCase());
    const matchesRole = roleFilter === 'All' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="space-y-6">
      
      {/* HEADER BAR HERO */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-6 bg-slate-900 text-white rounded-xl shadow-lg relative overflow-hidden border border-slate-800">
        <div className="absolute right-0 top-0 w-96 h-96 bg-brand-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="z-10">
          <div className="flex items-center gap-2.5">
            <span className="px-2.5 py-1 text-[10px] font-mono font-bold bg-brand-500/20 text-brand-400 rounded-full border border-brand-500/30">
              PLATFORM CONSOLE
            </span>
            {sysSettings.maintenanceMode && (
              <span className="px-2.5 py-1 text-[10px] font-mono font-bold bg-warning-500/20 text-warning-400 rounded-full border border-warning-500/30 animate-pulse">
                MAINTENANCE MODE ON
              </span>
            )}
          </div>
          <h1 className="text-2xl font-display font-bold tracking-tight font-sans tracking-tight mt-1">{sysSettings.platformName} Super Admin</h1>
          <p className="text-slate-400 text-xs font-sans mt-0.5">Control global multi-practice routing, tenant provision systems, SaaS architectures and core system logs.</p>
        </div>
        <div className="flex items-center gap-3 z-10 flex-shrink-0">
          <button
            onClick={handleTriggerBackup}
            className="px-3.5 py-2 text-xs font-sans font-bold bg-slate-800 border border-slate-700 rounded-xl hover:bg-slate-700 transition-all flex items-center gap-1.5 cursor-pointer text-slate-100"
            title="Export dynamic JSON dump of complete local storage"
          >
            <Download className="h-3.5 w-3.5" />
            Backup Database
          </button>
          <label className="px-3.5 py-2 text-xs font-sans font-bold bg-brand-600 rounded-xl hover:bg-brand-500 transition-all flex items-center gap-1.5 cursor-pointer text-white">
            <Upload className="h-3.5 w-3.5" />
            Restore State
            <input type="file" accept=".json" onChange={handleRestoreBackup} className="hidden" />
          </label>
        </div>
      </div>

      {/* CORE ALERTS SECTION (CRITICAL ALERTS IN PLATFORM) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="p-4 bg-danger-50 dark:bg-danger-950/20 border border-danger-200/50 dark:border-danger-900/40 rounded-xl flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-danger-500 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-bold text-danger-800 dark:text-danger-400 font-sans">Core Storage Capacity</h4>
            <p className="text-[11px] text-danger-700 dark:text-danger-300 font-sans mt-0.5">Platform container logs reaching 88% limit thresholds. Run cleanup logs.</p>
          </div>
        </div>
        <div className="p-4 bg-warning-50 dark:bg-warning-950/20 border border-warning-200/50 dark:border-warning-900/40 rounded-xl flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-warning-500 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-bold text-warning-800 dark:text-warning-400 font-sans">SaaS Renewal Notices</h4>
            <p className="text-[11px] text-warning-700 dark:text-warning-300 font-sans mt-0.5">3 active practice accounts are within 3 days of trial expiration timers.</p>
          </div>
        </div>
        <div className="p-4 bg-success-50 dark:bg-success-950/20 border border-success-200/50 dark:border-success-900/40 rounded-xl flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 text-success-500 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-bold text-success-800 dark:text-success-400 font-sans">RBAC Integrity Status</h4>
            <p className="text-[11px] text-success-700 dark:text-success-300 font-sans mt-0.5">Dual encryption handshakes healthy. JWT sessions fully locked. No intrusion events.</p>
          </div>
        </div>
      </div>

      {/* SUB-NAVIGATION BAR TABBED PANELS */}
      <div className="flex overflow-x-auto space-x-1 p-1 bg-white/80 dark:bg-slate-900/60 rounded-xl border border-slate-200/50 dark:border-slate-800/50 backdrop-blur-sm scrollbar-none">
        {[
          { id: 'dashboard', label: 'Monitor Dashboard', icon: Activity },
          { id: 'practices', label: 'Practices (Tenants)', icon: Server },
          { id: 'users', label: 'User Registry', icon: Users },
          { id: 'roles', label: 'Access Roles (RBAC)', icon: ShieldAlert },
          { id: 'saas', label: 'SaaS Tiers & Plans', icon: CreditCard },
          { id: 'modules', label: 'Features Controller', icon: Layers },
          { id: 'security', label: 'Security Audits', icon: History },
          { id: 'announcements', label: 'Platform Broadcast', icon: Volume2 },
          { id: 'tickets', label: 'Helpdesk Tickets', icon: MessageSquare },
          { id: 'api', label: 'API & Webhooks', icon: Key },
          { id: 'settings', label: 'System Config', icon: Settings },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as any)}
              className={`flex items-center gap-1.5 px-3 py-2 text-xs font-sans font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* MAIN VIEW CONTENT RENDERING */}
      <div className="bg-white/80 dark:bg-slate-900/60 rounded-xl border border-slate-200/50 dark:border-slate-800/50 backdrop-blur-sm shadow-sm overflow-hidden p-6 mt-4">
        
        {/* TAB 1: MONITOR DASHBOARD */}
        {activeSubTab === 'dashboard' && (
          <div className="space-y-6">
            <h3 className="text-sm font-bold font-sans text-slate-800 dark:text-slate-100 uppercase tracking-wider">System Live Health & Metrics Overview</h3>
            
            {/* Live Bento metrics blocks */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-150 dark:border-slate-800">
                <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono tracking-wider uppercase font-bold">Total Tenants</span>
                <div className="text-2xl font-display font-bold tracking-tight font-sans mt-1 text-brand-600 dark:text-brand-400">{practices.length} Practices</div>
                <div className="text-[10px] text-slate-400 font-sans mt-0.5">Active clusters, zero routing conflicts</div>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-150 dark:border-slate-800">
                <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono tracking-wider uppercase font-bold">Registered Users</span>
                <div className="text-2xl font-display font-bold tracking-tight font-sans mt-1 text-success-600 dark:text-success-400">{users.length} Platform</div>
                <div className="text-[10px] text-slate-400 font-sans mt-0.5">Doctors, Receptionists, Administrators</div>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-150 dark:border-slate-800">
                <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono tracking-wider uppercase font-bold">Live API Latency</span>
                <div className="text-2xl font-display font-bold tracking-tight font-sans mt-1 text-accent-600 dark:text-accent-400">{health.apiLat} ms</div>
                <div className="text-[10px] text-slate-400 font-sans mt-0.5">99.98% gateway handshake uptime</div>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-150 dark:border-slate-800">
                <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono tracking-wider uppercase font-bold">System Load</span>
                <div className="text-2xl font-display font-bold tracking-tight font-sans mt-1 text-purple-600 dark:text-purple-400">{health.cpu}% CPU</div>
                <div className="text-[10px] text-slate-400 font-sans mt-0.5">{health.ram} GB / 16GB Virtual Memory</div>
              </div>
            </div>

            {/* Platform Growth custom SVG graphs */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
              <div className="p-5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-150 dark:border-slate-800">
                <h4 className="text-xs font-bold font-sans text-slate-700 dark:text-slate-300 uppercase tracking-widest mb-3">Revenue & Tenant Acquisition Growth</h4>
                
                {/* SVG Chart */}
                <div className="h-44 w-full relative">
                  <svg className="w-full h-full" viewBox="0 0 500 200" preserveAspectRatio="none">
                    {/* Grid Lines */}
                    <line x1="0" y1="50" x2="500" y2="50" stroke="#f1f5f9" strokeDasharray="4 4" className="dark:stroke-slate-800/40" />
                    <line x1="0" y1="100" x2="500" y2="100" stroke="#f1f5f9" strokeDasharray="4 4" className="dark:stroke-slate-800/40" />
                    <line x1="0" y1="150" x2="500" y2="150" stroke="#f1f5f9" strokeDasharray="4 4" className="dark:stroke-slate-800/40" />
                    
                    {/* Area fill gradient for beautiful smooth modern line charts */}
                    <defs>
                      <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#0284c7" stopOpacity="0.25" />
                        <stop offset="100%" stopColor="#0284c7" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>
                    <path d="M 0 160 Q 125 110 250 85 T 500 45 L 500 200 L 0 200 Z" fill="url(#chartGradient)" />
                    <path d="M 0 160 Q 125 110 250 85 T 500 45" fill="none" stroke="#0284c7" strokeWidth="3" />
                    
                    {/* Highlight Dots */}
                    <circle cx="250" cy="85" r="4" fill="#0284c7" stroke="#fff" strokeWidth="2" />
                    <circle cx="500" cy="45" r="4" fill="#0284c7" stroke="#fff" strokeWidth="2" />
                  </svg>
                  <div className="absolute top-2 left-2 px-2 py-0.5 text-[9px] font-mono font-bold bg-brand-500 text-white rounded-md">₹14.62L Monthly MRR</div>
                </div>
                <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-2 px-1">
                  <span>Q1 (2026)</span>
                  <span>Q2 (2026)</span>
                  <span>Q3 (Active)</span>
                </div>
              </div>

              <div className="p-5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-150 dark:border-slate-800">
                <h4 className="text-xs font-bold font-sans text-slate-700 dark:text-slate-300 uppercase tracking-widest mb-3">Live API Ingress Handshakes Rate</h4>
                
                {/* SVG Bar Chart representing API triggers */}
                <div className="h-44 w-full relative flex items-end justify-between gap-2.5 px-2">
                  {[24, 38, 45, 30, 55, 68, 75, 48, 85, 90, 72, 95].map((val, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1">
                      <div className="w-full bg-brand-500/20 dark:bg-brand-500/10 hover:bg-brand-500 rounded-md transition-all relative group" style={{ height: `${val * 1.3}px` }}>
                        <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[9px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-20 pointer-events-none">
                          {val}k Req
                        </div>
                      </div>
                      <span className="text-[8px] font-mono text-slate-400">Hr {i * 2}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-2.5 text-center text-[10px] text-slate-400 font-sans">
                  Total load: <span className="font-bold text-slate-600 dark:text-slate-300">720,450 requests processed</span> today (99.98% successful)
                </div>
              </div>
            </div>

            {/* Quick Analytics Summary Box */}
            <div className="p-4 bg-brand-50/40 dark:bg-brand-950/10 border border-brand-100/40 dark:border-brand-900/20 rounded-xl">
              <h4 className="text-xs font-bold text-brand-700 dark:text-brand-400 font-sans uppercase tracking-wider mb-2">Automated SaaS Performance Insights</h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 font-sans leading-relaxed">
                The platform is running smoothly. Tenant acquisition grew <span className="font-bold text-success-600">+14%</span> this fortnight. Premium module activation charts show <span className="font-bold text-brand-600">AI Copilot</span> is the most enabled add-on across professional healthcare tiers.
              </p>
            </div>

            {/* Centralized System Health & Services Status */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-1 p-5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-150 dark:border-slate-800 space-y-4">
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-widest flex items-center gap-1.5">
                  <Database className="h-4 w-4 text-brand-600" />
                  Enterprise Health Status
                </h4>
                
                <div className="space-y-3">
                  <div className="flex justify-between items-center pb-2 border-b border-slate-200/50 dark:border-slate-800/50 text-xs">
                    <span className="text-slate-500 font-sans">Database Status</span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-success-100 dark:bg-success-950/40 text-success-700 dark:text-success-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-success-500 animate-pulse" />
                      Active & Replicated
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center pb-2 border-b border-slate-200/50 dark:border-slate-800/50 text-xs">
                    <span className="text-slate-500 font-sans">Auth Handshake API</span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-success-100 dark:bg-success-950/40 text-success-700 dark:text-success-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-success-500" />
                      Operational (JWT Auth)
                    </span>
                  </div>

                  <div className="flex justify-between items-center pb-2 border-b border-slate-200/50 dark:border-slate-800/50 text-xs">
                    <span className="text-slate-500 font-sans">System Uptime</span>
                    <span className="font-mono text-slate-700 dark:text-slate-300 font-bold">{health.uptime}%</span>
                  </div>

                  <div className="space-y-1.5 pt-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500 font-sans">Relational Storage Limit</span>
                      <span className="font-mono text-slate-700 dark:text-slate-300 font-bold">14.2 GB / 100 GB</span>
                    </div>
                    <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div className="bg-brand-600 h-full rounded-full transition-all duration-500" style={{ width: '14.2%' }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Centralized Error Log Monitor */}
              <div className="lg:col-span-2 p-5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-150 dark:border-slate-800 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-widest flex items-center gap-1.5">
                    <AlertTriangle className="h-4 w-4 text-warning-500" />
                    Centralized Error Logging
                  </h4>
                  {errorLogs.length > 0 && (
                    <button
                      onClick={() => {
                        clearErrorLogs();
                        setErrorLogs([]);
                      }}
                      className="px-2 py-1 text-[10px] font-bold font-sans text-danger-600 hover:text-danger-700 border border-danger-200 hover:border-danger-300 rounded bg-white/80 dark:bg-slate-900/60 backdrop-blur-sm dark:border-slate-800 cursor-pointer"
                    >
                      Wipe Logs
                    </button>
                  )}
                </div>

                {/* Error Log Simulator Triggers */}
                <div className="p-3 bg-white/80 dark:bg-slate-900/60 backdrop-blur-sm/60 border border-slate-200/60 dark:border-slate-800/60 rounded-lg shadow-sm backdrop-blur-sm transition-all space-y-2">
                  <span className="text-[10px] font-mono font-bold text-slate-400 uppercase">Trigger Mock Exception Checklist</span>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => handleSimulateError('frontend', 'React state error during dashboard render transition.')}
                      className="px-2 py-1 text-[10px] font-semibold font-sans bg-warning-50 dark:bg-warning-950/20 text-warning-700 dark:text-warning-400 rounded hover:opacity-80 cursor-pointer"
                    >
                      + Frontend Error
                    </button>
                    <button
                      onClick={() => handleSimulateError('api', 'Gateway timed out responding to clinic synchronization. (Status: 504)')}
                      className="px-2 py-1 text-[10px] font-semibold font-sans bg-accent-50 dark:bg-accent-950/20 text-accent-700 dark:text-accent-400 rounded hover:opacity-80 cursor-pointer"
                    >
                      + API Error
                    </button>
                    <button
                      onClick={() => handleSimulateError('database', 'Unique Constraint Violation in patient ledger index.')}
                      className="px-2 py-1 text-[10px] font-semibold font-sans bg-danger-50 dark:bg-danger-950/20 text-danger-700 dark:text-danger-400 rounded hover:opacity-80 cursor-pointer"
                    >
                      + Database Error
                    </button>
                    <button
                      onClick={() => handleSimulateError('auth', 'Expired security session handshake token.')}
                      className="px-2 py-1 text-[10px] font-semibold font-sans bg-purple-50 dark:bg-purple-950/20 text-purple-700 dark:text-purple-400 rounded hover:opacity-80 cursor-pointer"
                    >
                      + Auth Error
                    </button>
                  </div>
                </div>

                {/* Logs Table */}
                <div className="max-h-52 overflow-y-auto border border-slate-200/50 dark:border-slate-800/50 rounded-lg bg-white/80 dark:bg-slate-900/60 backdrop-blur-sm">
                  {errorLogs.length > 0 ? (
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                      {errorLogs.map((log) => {
                        let typeColor = 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300';
                        if (log.type === 'frontend') typeColor = 'bg-warning-50 dark:bg-warning-950 text-warning-700 dark:text-warning-400';
                        else if (log.type === 'api') typeColor = 'bg-accent-50 dark:bg-accent-950 text-accent-700 dark:text-accent-400';
                        else if (log.type === 'database') typeColor = 'bg-danger-50 dark:bg-danger-950 text-danger-700 dark:text-danger-400';
                        else if (log.type === 'auth') typeColor = 'bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-400';

                        return (
                          <div key={log.id} className="p-3 text-xs flex flex-col gap-1 hover:bg-slate-50 dark:hover:bg-slate-850">
                            <div className="flex items-center justify-between">
                              <span className={`px-2 py-0.5 rounded font-mono text-[9px] font-bold uppercase ${typeColor}`}>
                                {log.type}
                              </span>
                              <span className="text-[10px] font-mono text-slate-400">
                                {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                              </span>
                            </div>
                            <p className="font-mono text-[11px] text-slate-700 dark:text-slate-300 break-words font-medium">{log.message}</p>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="py-12 text-center text-[11px] font-mono text-slate-400">
                      <ShieldCheck className="h-8 w-8 mx-auto text-success-500 mb-2.5 animate-pulse" />
                      Zero system anomalies. Platform kernel reporting pristine state.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PRACTICES (TENANTS) */}
        {activeSubTab === 'practices' && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-bold font-sans text-slate-800 dark:text-slate-100 uppercase tracking-wider">Tenant Practice Management</h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-sans">Manage medical clinics, diagnostic chambers, pathology units, and physiotherapy groups globally.</p>
              </div>
              <button
                onClick={() => {
                  setPracticeForm({ name: '', type: 'Clinic', plan: 'Free Trial', email: '', phone: '', ownerName: '' });
                  setIsAddingPractice(true);
                }}
                className="px-3 py-2 text-xs font-bold font-sans bg-brand-600 text-white rounded-xl hover:bg-brand-500 cursor-pointer flex items-center gap-1.5 self-start md:self-auto"
              >
                <Plus className="h-4 w-4" /> Add New Practice
              </button>
            </div>

            {/* Search & Filters */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-grow">
                <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search tenants by practice name or clinic owner..."
                  value={searchPractice}
                  onChange={(e) => setSearchPractice(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-xs font-sans rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100"
                />
              </div>
              <div className="flex gap-2">
                {['All', 'Clinic', 'Pathology Lab', 'Physiotherapy Center'].map((type) => (
                  <button
                    key={type}
                    onClick={() => setFilterType(type)}
                    className={`px-5 py-2.5 text-xs font-sans rounded-lg border transition-all cursor-pointer ${
                      filterType === type
                        ? 'bg-brand-50 border-brand-200 text-brand-700 font-bold dark:bg-brand-950/20 dark:border-brand-800/40 dark:text-brand-400'
                        : 'bg-white border-slate-200 text-slate-500 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-400'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {/* Provision practice form if active */}
            {isAddingPractice && practiceForm && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-150 dark:border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold font-sans uppercase tracking-widest text-slate-700 dark:text-slate-300">
                    {practiceForm.id ? 'Modify Tenant Credentials' : 'Provision Healthcare Tenant'}
                  </h4>
                  <button onClick={() => { setIsAddingPractice(false); setPracticeForm(null); }} className="text-slate-400 hover:text-slate-600"><X className="h-4 w-4" /></button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[10px] font-mono text-slate-500 uppercase">Practice Name *</label>
                    <input
                      type="text"
                      value={practiceForm.name || ''}
                      onChange={(e) => setPracticeForm({ ...practiceForm, name: e.target.value })}
                      className="w-full p-2.5 mt-1 text-xs border border-slate-200 dark:border-slate-800 rounded-lg dark:bg-slate-900"
                      placeholder="e.g. Apollo Diagnostics"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-slate-500 uppercase">Tenant Unit Type</label>
                    <select
                      value={practiceForm.type || 'Clinic'}
                      onChange={(e) => setPracticeForm({ ...practiceForm, type: e.target.value as any })}
                      className="w-full p-2.5 mt-1 text-xs border border-slate-200 dark:border-slate-800 rounded-lg dark:bg-slate-900"
                    >
                      <option value="Clinic">Clinic</option>
                      <option value="Diagnostic Center">Diagnostic Center</option>
                      <option value="Pathology Lab">Pathology Lab</option>
                      <option value="Physiotherapy Center">Physiotherapy Center</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-slate-500 uppercase">SaaS Tier Plan</label>
                    <select
                      value={practiceForm.plan || 'Free Trial'}
                      onChange={(e) => setPracticeForm({ ...practiceForm, plan: e.target.value as any })}
                      className="w-full p-2.5 mt-1 text-xs border border-slate-200 dark:border-slate-800 rounded-lg dark:bg-slate-900"
                    >
                      <option value="Free Trial">Free Trial</option>
                      <option value="Basic">Basic</option>
                      <option value="Professional">Professional</option>
                      <option value="Enterprise">Enterprise</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-slate-500 uppercase">Owner Full Name</label>
                    <input
                      type="text"
                      value={practiceForm.ownerName || ''}
                      onChange={(e) => setPracticeForm({ ...practiceForm, ownerName: e.target.value })}
                      className="w-full p-2.5 mt-1 text-xs border border-slate-200 dark:border-slate-800 rounded-lg dark:bg-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-slate-500 uppercase">Contact Email</label>
                    <input
                      type="email"
                      value={practiceForm.email || ''}
                      onChange={(e) => setPracticeForm({ ...practiceForm, email: e.target.value })}
                      className="w-full p-2.5 mt-1 text-xs border border-slate-200 dark:border-slate-800 rounded-lg dark:bg-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-slate-500 uppercase">Contact Phone</label>
                    <input
                      type="text"
                      value={practiceForm.phone || ''}
                      onChange={(e) => setPracticeForm({ ...practiceForm, phone: e.target.value })}
                      className="w-full p-2.5 mt-1 text-xs border border-slate-200 dark:border-slate-800 rounded-lg dark:bg-slate-900"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2.5">
                  <button onClick={() => { setIsAddingPractice(false); setPracticeForm(null); }} className="px-3 py-2 text-xs border rounded-lg">Cancel</button>
                  <button onClick={handleSavePractice} className="px-3 py-2 text-xs font-bold bg-brand-600 text-white rounded-lg hover:bg-brand-500">Save Config</button>
                </div>
              </motion.div>
            )}

            {/* Table of practices */}
            <div className="overflow-x-auto border border-slate-150 dark:border-slate-800 rounded-xl">
              <table className="modern-table">
                <thead>
                  <tr>
                    <th>Practice Workspace</th>
                    <th>Type</th>
                    <th>Subscribed Tier</th>
                    <th>Owner Contact</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPractices.map(p => (
                    <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/20">
                      <td className="p-3">
                        <div className="font-bold text-slate-900 dark:text-white">{p.name}</div>
                        <div className="text-[10px] text-slate-400 font-mono">ID: {p.id} • Created: {p.createdAt}</div>
                      </td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          {p.type}
                        </span>
                      </td>
                      <td className="p-3 font-semibold text-brand-600 dark:text-brand-400">{p.plan}</td>
                      <td className="p-3">
                        <div>{p.ownerName}</div>
                        <div className="text-[10px] text-slate-400">{p.email}</div>
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                          p.status === 'Active' ? 'bg-success-50 text-success-700 dark:bg-success-950/20 dark:text-success-400' :
                          p.status === 'Suspended' ? 'bg-warning-50 text-warning-700 dark:bg-warning-950/20 dark:text-warning-400' :
                          'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                        }`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleTogglePracticeStatus(p.id, p.status)}
                            className="p-1 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer text-[10px] px-2"
                            title="Toggle Suspension"
                          >
                            {p.status === 'Active' ? 'Suspend' : 'Activate'}
                          </button>
                          <button
                            onClick={() => { setPracticeForm(p); setIsAddingPractice(true); }}
                            className="p-1 rounded bg-accent-50 text-accent-600 hover:bg-accent-100 dark:bg-accent-950/20 dark:text-accent-400 cursor-pointer"
                          >
                            <Edit className="h-3 w-3" />
                          </button>
                          <button
                            onClick={() => handleDeletePractice(p.id, p.name)}
                            className="p-1 rounded bg-danger-50 text-danger-600 hover:bg-danger-100 dark:bg-danger-950/20 dark:text-danger-400 cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredPractices.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-400 font-sans">No tenant practices matches filter conditions.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: USER REGISTRY */}
        {activeSubTab === 'users' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold font-sans text-slate-800 dark:text-slate-100 uppercase tracking-wider">Unified Platform User Registry</h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-sans">System-wide control across clinical practitioners, clinic administrators, and support staff.</p>
              </div>
            </div>

            {/* Filter controls */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-grow">
                <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search user profiles by name, email or access role..."
                  value={searchUser}
                  onChange={(e) => setSearchUser(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-xs font-sans rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100"
                />
              </div>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="p-2 text-xs border border-slate-200 dark:border-slate-800 rounded-lg dark:bg-slate-900"
              >
                <option value="All">All Privilege Roles</option>
                <option value="Admin">System Admin</option>
                <option value="Clinic Owner">Clinic Owner</option>
                <option value="Doctor">Doctor</option>
                <option value="Receptionist">Receptionist</option>
              </select>
            </div>

            <div className="overflow-x-auto border border-slate-150 dark:border-slate-800 rounded-xl">
              <table className="modern-table">
                <thead>
                  <tr>
                    <th>User Information</th>
                    <th>Primary Role</th>
                    <th>Workspace Assigned</th>
                    <th>Role History Logs</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map(u => (
                    <tr key={u.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/20">
                      <td className="p-3">
                        <div className="font-bold text-slate-900 dark:text-white">{u.fullName}</div>
                        <div className="text-[10px] text-slate-400">{u.email}</div>
                      </td>
                      <td className="p-3 font-semibold text-brand-600 dark:text-brand-400">{u.role}</td>
                      <td className="p-3 font-mono text-slate-500">
                        {u.practiceId ? practices.find(p => p.id === u.practiceId)?.name || 'Tenant Clinic' : 'Platform Core System'}
                      </td>
                      <td className="p-3">
                        <ul className="list-disc pl-3 text-[10px] text-slate-400 space-y-0.5">
                          {u.roleHistory.map((h, i) => <li key={i}>{h}</li>)}
                        </ul>
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                          u.status === 'Active' ? 'bg-success-50 text-success-700 dark:bg-success-950/20 dark:text-success-400' :
                          'bg-warning-50 text-warning-700 dark:bg-warning-950/20 dark:text-warning-400'
                        }`}>
                          {u.status}
                        </span>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleResetUserPassword(u.email)}
                            className="p-1 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] px-2 cursor-pointer"
                          >
                            Reset Pwd
                          </button>
                          <button
                            onClick={() => handleToggleUserStatus(u.id, u.fullName, u.status)}
                            className={`p-1 rounded text-[10px] px-2 cursor-pointer ${
                              u.status === 'Active' ? 'bg-danger-50 text-danger-600 hover:bg-danger-100' : 'bg-success-50 text-success-600 hover:bg-success-100'
                            }`}
                          >
                            {u.status === 'Active' ? 'Deactivate' : 'Reactivate'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: ACCESS ROLES (RBAC) */}
        {activeSubTab === 'roles' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-bold font-sans text-slate-800 dark:text-slate-100 uppercase tracking-wider">Role-Based Access Control (RBAC) Matrix</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-sans">Clone standard authorization groups or provision brand new custom roles to fine-tune platform permissions.</p>
            </div>

            {/* Custom Role Maker Form */}
            <div className="p-5 bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-800 rounded-xl space-y-4">
              <h4 className="text-xs font-bold font-sans uppercase text-slate-700 dark:text-slate-200">Create Custom Role Privilege Level</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Custom Role Name (e.g. Associate Doctor)"
                  value={newRoleName}
                  onChange={(e) => setNewRoleName(e.target.value)}
                  className="p-2.5 text-xs rounded-lg border dark:bg-slate-900 border-slate-200 dark:border-slate-800"
                />
                <input
                  type="text"
                  placeholder="Brief Privilege Description..."
                  value={newRoleDesc}
                  onChange={(e) => setNewRoleDesc(e.target.value)}
                  className="p-2.5 text-xs rounded-lg border dark:bg-slate-900 border-slate-200 dark:border-slate-800"
                />
              </div>

              {/* Matrix checkboxes */}
              <div>
                <span className="block text-[10px] font-mono text-slate-400 uppercase mb-2">Granular Feature Permissions toggles:</span>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3.5">
                  {Object.keys(newRolePerms).map((perm) => (
                    <label key={perm} className="flex items-center gap-1.5 p-2 bg-white/80 dark:bg-slate-900/60 backdrop-blur-sm rounded-lg border dark:border-slate-800 cursor-pointer text-xs select-none">
                      <input
                        type="checkbox"
                        checked={(newRolePerms as any)[perm]}
                        onChange={() => setNewRolePerms({ ...newRolePerms, [perm]: !(newRolePerms as any)[perm] })}
                        className="accent-brand-600 rounded"
                      />
                      <span className="capitalize">{perm}</span>
                    </label>
                  ))}
                </div>
              </div>

              <button
                onClick={handleCreateCustomRole}
                className="px-3.5 py-2 text-xs font-bold bg-brand-600 hover:bg-brand-500 text-white rounded-lg cursor-pointer flex items-center gap-1"
              >
                <Plus className="h-4 w-4" /> Save Custom Role
              </button>
            </div>

            {/* List Roles */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {roles.map(r => (
                <div key={r.id} className="p-4 bg-white dark:bg-slate-950 border border-slate-150 dark:border-slate-800 rounded-xl space-y-3 relative overflow-hidden">
                  <div className="absolute top-3 right-3 flex gap-1.5">
                    {r.isCustom && <span className="px-2 py-0.5 text-[8px] font-mono font-bold bg-purple-50 text-purple-600 dark:bg-purple-950/20 dark:text-purple-400 rounded">CUSTOM</span>}
                    <button
                      onClick={() => handleCloneRole(r)}
                      className="text-[10px] text-brand-600 hover:underline cursor-pointer"
                    >
                      Clone Role
                    </button>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white font-sans">{r.name} Role Group</h4>
                    <p className="text-[11px] text-slate-400 font-sans mt-0.5">{r.description}</p>
                  </div>
                  
                  {/* Permissions mini badge grid */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {Object.keys(r.permissions).map(p => {
                      const enabled = r.permissions[p];
                      return (
                        <span key={p} className={`text-[9px] px-2 py-0.5 rounded-full font-mono ${
                          enabled ? 'bg-success-50 text-success-700 dark:bg-success-950/20 dark:text-success-400' : 'bg-slate-50 text-slate-400 dark:bg-slate-900/40 dark:text-slate-600'
                        }`}>
                          {p}: {enabled ? 'Granted' : 'Blocked'}
                        </span>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: SAAS TIERS & PLANS */}
        {activeSubTab === 'saas' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-bold font-sans text-slate-800 dark:text-slate-100 uppercase tracking-wider">SaaS Tier Plan & Restrictions Architecture</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-sans">Set billing parameters, local database record thresholds and trial duration limits per tier.</p>
            </div>

            {/* Matrix of SaaS pricing tiers */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {[
                { name: 'Free Trial', price: '₹0 / month', docs: 2, storage: '1 GB', keys: 0, color: 'border-slate-200' },
                { name: 'Basic Tier', price: '₹14,999 / month', docs: 5, storage: '20 GB', keys: 2, color: 'border-accent-200' },
                { name: 'Professional', price: '₹29,999 / month', docs: 20, storage: '100 GB', keys: 10, color: 'border-brand-300 shadow-sm' },
                { name: 'Enterprise', price: 'Custom / Quote', docs: 'Unlimited', storage: '1 TB', keys: 'Unlimited', color: 'border-purple-300' },
              ].map((p, i) => (
                <div key={i} className={`p-5 bg-slate-50 dark:bg-slate-950 border rounded-xl space-y-4 ${p.color}`}>
                  <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">{p.name}</h4>
                    <div className="text-brand-600 dark:text-brand-400 font-sans text-lg font-display font-semibold tracking-tight mt-1">{p.price}</div>
                  </div>
                  <ul className="text-[11px] space-y-2 text-slate-500 dark:text-slate-400">
                    <li className="flex justify-between"><span>Max Doctors:</span> <span className="font-bold text-slate-700 dark:text-slate-200">{p.docs}</span></li>
                    <li className="flex justify-between"><span>Storage limit:</span> <span className="font-bold text-slate-700 dark:text-slate-200">{p.storage}</span></li>
                    <li className="flex justify-between"><span>External API Keys:</span> <span className="font-bold text-slate-700 dark:text-slate-200">{p.keys}</span></li>
                    <li className="flex justify-between"><span>Daily DB Auto-Backup:</span> <span className="font-bold text-success-600">Included</span></li>
                  </ul>
                  <button className="w-full py-1.5 text-xs font-bold font-sans bg-white/80 dark:bg-slate-900/60 backdrop-blur-sm border dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-100 cursor-pointer">
                    Adjust Thresholds
                  </button>
                </div>
              ))}
            </div>

            {/* Future SaaS Subscription Billing Readiness Alert */}
            <div className="p-4 bg-brand-50/40 dark:bg-brand-950/10 border border-brand-100/40 dark:border-brand-800/20 rounded-xl flex items-start gap-3">
              <Laptop className="h-5 w-5 text-brand-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-brand-700 dark:text-brand-400 font-sans">Payment Integration Ready</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-300 font-sans mt-0.5">
                  SaaS billing components are connected to razorpay webhooks. Toggling plans automatically shifts practice usage restrictions dynamically within local databases without requiring code edits.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: FEATURES CONTROLLER */}
        {activeSubTab === 'modules' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-bold font-sans text-slate-800 dark:text-slate-100 uppercase tracking-wider">Dynamic Platform Feature Controllers</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-sans">Toggle core platform modular systems globally. When a module is turned off, tenant routing blocks that feature across all clinics instantly.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { key: 'ai', label: 'Gemini AI Diagnostic Copilot', desc: 'Server-side summarization algorithms, automatic diagnostic logs and auto-suggest medicines.', icon: Activity },
                { key: 'voice', label: 'Hands-Free Voice Assitant System', desc: 'Audio recording stream triggers, Indian vernacular language transcription translation grids.', icon: Volume2 },
                { key: 'insurance', label: 'Multi-Provider Insurance Claims Engine', desc: 'Secure claims dispatch portals, third party eligibility reconciliation pipelines.', icon: ShieldAlert },
                { key: 'laboratory', label: 'Laboratory Diagnostic & Imaging Desk', desc: 'Full patient pathology specimen tracking queue, sample reporting files indexing.', icon: Database },
                { key: 'inventory', label: 'Pharmacy & Stock Inventory Tracker', desc: 'Consumable drug warning alarms, automatic clinic purchase-order generators.', icon: Layers },
                { key: 'billing', label: 'SaaS Accounting & Billing Core', desc: 'Integrated invoice layouts, payment gateway settle modules and tax matrices.', icon: CreditCard },
              ].map((m) => {
                const Icon = m.icon;
                const enabled = platformModules[m.key];
                return (
                  <div key={m.key} className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-800 rounded-xl flex items-center justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-lg ${enabled ? 'bg-brand-500/10 text-brand-600 dark:text-brand-400' : 'bg-slate-200 text-slate-400 dark:bg-slate-900'}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white font-sans">{m.label}</h4>
                        <p className="text-[10px] text-slate-400 font-sans mt-0.5">{m.desc}</p>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => handleToggleModule(m.key)}
                      className="text-brand-600 dark:text-brand-400 hover:opacity-80 transition-all cursor-pointer"
                    >
                      {enabled ? (
                        <ToggleRight className="h-10 w-10 text-brand-600" />
                      ) : (
                        <ToggleLeft className="h-10 w-10 text-slate-400" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 7: SECURITY AUDITS */}
        {activeSubTab === 'security' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold font-sans text-slate-800 dark:text-slate-100 uppercase tracking-wider">Platform Security Trails & Audit Logs</h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-sans">Tamper-proof registry records tracking every critical back-office action, IP address and database mutation.</p>
              </div>
              <button
                onClick={() => handleExportSystemReport('audits', 'CSV')}
                className="px-5 py-2.5 text-xs font-bold font-sans bg-slate-100 dark:bg-slate-800 border dark:border-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 rounded-lg flex items-center gap-1 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" /> Export Security Audit Logs
              </button>
            </div>

            {/* Filter Table log list */}
            <div className="overflow-x-auto border border-slate-150 dark:border-slate-800 rounded-xl">
              <table className="modern-table">
                <thead>
                  <tr>
                    <th>Log timestamp</th>
                    <th>Operator User</th>
                    <th>Secure Action</th>
                    <th>Affected Module</th>
                    <th>IP Address</th>
                    <th>Secure Changes Detail Log</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="p-3 text-slate-400 whitespace-nowrap">2026-07-08 10:43:12</td>
                    <td className="p-3 font-sans font-semibold text-slate-800 dark:text-white">Dr. Sarah Jenkins (Admin)</td>
                    <td className="p-3"><span className="px-2 py-0.5 bg-danger-50 text-danger-700 rounded text-[9px] font-bold">PLATFORM_MODULE_TOGGLE</span></td>
                    <td className="p-3 font-sans">Module Controller</td>
                    <td className="p-3 text-slate-400">192.168.1.105</td>
                    <td className="p-3 text-slate-500 font-sans">Toggled module AI to status true system-wide.</td>
                  </tr>
                  <tr>
                    <td className="p-3 text-slate-400 whitespace-nowrap">2026-07-08 09:24:50</td>
                    <td className="p-3 font-sans font-semibold text-slate-800 dark:text-white">Elena Rostova (Owner)</td>
                    <td className="p-3"><span className="px-2 py-0.5 bg-brand-50 text-brand-700 rounded text-[9px] font-bold">PRACTICE_UPDATE</span></td>
                    <td className="p-3 font-sans">Practice Registry</td>
                    <td className="p-3 text-slate-400">45.230.12.9</td>
                    <td className="p-3 text-slate-500 font-sans">Modified bank settlement accounts structures.</td>
                  </tr>
                  <tr>
                    <td className="p-3 text-slate-400 whitespace-nowrap">2026-07-08 02:00:00</td>
                    <td className="p-3 font-sans font-semibold text-slate-800 dark:text-white">SYSTEM DELEGATOR</td>
                    <td className="p-3"><span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-[9px] font-bold">CRON_BACKUP_AUTO</span></td>
                    <td className="p-3 font-sans">System Backup</td>
                    <td className="p-3 text-slate-400">127.0.0.1</td>
                    <td className="p-3 text-slate-500 font-sans">Successfully created routine DB file Auto_Daily_Replica_07-07-2026.json.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 8: PLATFORM BROADCAST */}
        {activeSubTab === 'announcements' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-bold font-sans text-slate-800 dark:text-slate-100 uppercase tracking-wider">Broadcaster & Maintenance Advisories</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-sans">Send dynamic banner notices or critical downtime alerts to specific practices or user roles globally.</p>
            </div>

            {/* Form to create announcement */}
            <div className="p-5 bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-800 rounded-xl space-y-4">
              <h4 className="text-xs font-bold font-sans uppercase text-slate-700 dark:text-slate-200">Dispatch Global Notification Banner</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-[10px] font-mono text-slate-500 uppercase">Announcement Title *</label>
                  <input
                    type="text"
                    placeholder="e.g. Server Cluster Upgrade Alert"
                    value={broadcastTitle}
                    onChange={(e) => setBroadcastTitle(e.target.value)}
                    className="w-full p-2.5 mt-1 text-xs border border-slate-200 dark:border-slate-800 rounded-lg dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono text-slate-500 uppercase">Alert Severity Level</label>
                  <select
                    value={broadcastUrgency}
                    onChange={(e) => setBroadcastUrgency(e.target.value as any)}
                    className="w-full p-2.5 mt-1 text-xs border border-slate-200 dark:border-slate-800 rounded-lg dark:bg-slate-900"
                  >
                    <option value="Info">Info Banner</option>
                    <option value="Warning">Warning Alert</option>
                    <option value="Critical">Critical (Downtime Red alert)</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-mono text-slate-500 uppercase">Broadcast message *</label>
                <textarea
                  placeholder="Detail clear downtime periods, service restorations times..."
                  value={broadcastMsg}
                  onChange={(e) => setBroadcastMsg(e.target.value)}
                  className="w-full p-2.5 mt-1 text-xs border border-slate-200 dark:border-slate-800 rounded-lg dark:bg-slate-900 h-20"
                />
              </div>
              <button
                onClick={handleDispatchAnnouncement}
                className="px-5 py-2.5 text-xs font-bold bg-brand-600 hover:bg-brand-500 text-white rounded-lg cursor-pointer"
              >
                Send Broadcast Alert
              </button>
            </div>

            {/* List Active broadcasts */}
            <div className="space-y-3">
              <h4 className="text-xs font-mono text-slate-400 uppercase">Sent Broadcast Logs</h4>
              {announcements.map((ann) => (
                <div key={ann.id} className={`p-4 rounded-xl border flex items-start gap-3 ${
                  ann.urgency === 'Critical' ? 'bg-danger-50/40 border-danger-150 dark:bg-danger-950/10 dark:border-danger-900/30' :
                  ann.urgency === 'Warning' ? 'bg-warning-50/40 border-warning-150 dark:bg-warning-950/10 dark:border-warning-900/30' :
                  'bg-slate-50 border-slate-200 dark:bg-slate-950 dark:border-slate-800'
                }`}>
                  <Bell className={`h-5 w-5 flex-shrink-0 ${
                    ann.urgency === 'Critical' ? 'text-danger-500' :
                    ann.urgency === 'Warning' ? 'text-warning-500' :
                    'text-brand-500'
                  }`} />
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white font-sans">{ann.title}</h4>
                      <span className="text-[9px] text-slate-400 font-mono">• Dispatched {ann.createdAt}</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 font-sans mt-1">{ann.message}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 9: HELPDESK TICKETS */}
        {activeSubTab === 'tickets' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-bold font-sans text-slate-800 dark:text-slate-100 uppercase tracking-wider">Multi-Tenant Technical Helpdesk</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-sans">Resolve client tickets filed by practice owners, doctors, and lab technicians directly.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Ticket list */}
              <div className="lg:col-span-1 space-y-3">
                <span className="block text-[10px] font-mono text-slate-400 uppercase">Incoming Support Tickets</span>
                {tickets.map(tk => (
                  <button
                    key={tk.id}
                    onClick={() => setActiveTicket(tk)}
                    className={`w-full p-4 rounded-xl border text-left cursor-pointer transition-all ${
                      activeTicket?.id === tk.id
                        ? 'bg-brand-50/40 border-brand-200 dark:bg-brand-950/20 dark:border-brand-800'
                        : 'bg-white border-slate-150 dark:bg-slate-950 dark:border-slate-850 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <span className="text-[10px] font-mono font-bold text-brand-600 dark:text-brand-400">{tk.id}</span>
                      <span className={`px-2 py-0.5 rounded text-[8px] font-bold ${
                        tk.priority === 'Critical' ? 'bg-danger-50 text-danger-700' :
                        tk.priority === 'High' ? 'bg-warning-50 text-warning-700' :
                        'bg-slate-100 text-slate-600'
                      }`}>{tk.priority}</span>
                    </div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white mt-1 truncate">{tk.title}</h4>
                    <p className="text-[10px] text-slate-400 mt-1">{tk.practiceName} • Status: <span className="font-semibold text-slate-600">{tk.status}</span></p>
                  </button>
                ))}
              </div>

              {/* Chat View */}
              <div className="lg:col-span-2 p-5 bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-800 rounded-xl flex flex-col justify-between min-h-[350px]">
                {activeTicket ? (
                  <div className="flex flex-col h-full justify-between space-y-4">
                    <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white font-sans">{activeTicket.title}</h4>
                        <span className="text-[10px] text-slate-400 font-mono">Assigned: {activeTicket.assignedTo}</span>
                      </div>
                      <p className="text-[10px] text-slate-500 font-sans mt-0.5">Practice: {activeTicket.practiceName}</p>
                    </div>

                    {/* Chat log */}
                    <div className="flex-1 space-y-3.5 overflow-y-auto max-h-52 pr-1">
                      {activeTicket.replies.map((rep, idx) => (
                        <div key={idx} className={`p-3 rounded-lg max-w-[85%] ${
                          rep.sender === 'System Super Admin'
                            ? 'bg-brand-600 text-white ml-auto'
                            : 'bg-white/80 dark:bg-slate-900/60 backdrop-blur-sm border border-slate-150 dark:border-slate-800 mr-auto'
                        }`}>
                          <div className="text-[9px] font-mono opacity-80">{rep.sender} • {rep.timestamp}</div>
                          <div className="text-xs font-sans mt-1 leading-relaxed">{rep.message}</div>
                        </div>
                      ))}
                    </div>

                    {/* Reply input */}
                    <div className="flex gap-2 border-t border-slate-200 dark:border-slate-800 pt-3">
                      <input
                        type="text"
                        placeholder="Write dynamic tech response ticket reply..."
                        value={ticketReply}
                        onChange={(e) => setTicketReply(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') handleSendTicketReply(); }}
                        className="flex-grow p-2.5 text-xs rounded-xl border dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-850 dark:text-slate-100"
                      />
                      <button
                        onClick={handleSendTicketReply}
                        className="px-5 py-2.5 text-xs font-bold bg-brand-600 hover:bg-brand-500 text-white rounded-xl cursor-pointer"
                      >
                        Reply
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center text-center h-full text-slate-400 py-12">
                    <MessageSquare className="h-10 w-10 text-slate-300" />
                    <h4 className="text-xs font-bold font-sans mt-2">No Ticket Selected</h4>
                    <p className="text-[11px] font-sans">Select any active tech assistance ticket from the list panel to initialize live reply chat dialogues.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 10: API & INTEGRATIONS */}
        {activeSubTab === 'api' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-bold font-sans text-slate-800 dark:text-slate-100 uppercase tracking-wider">Developer API Authorization Tokens & Webhooks</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-sans">Enable external third-party laboratory synchronizations or diagnostic centers integration hooks with strict rate-limiting.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* API keys block */}
              <div className="p-5 bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-800 rounded-xl space-y-4">
                <h4 className="text-xs font-bold font-sans uppercase text-slate-700 dark:text-slate-200">Generate Live REST API Token</h4>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Client Token Name (e.g. Fortis Labs Webhook)"
                    value={newKeyName}
                    onChange={(e) => setNewKeyName(e.target.value)}
                    className="flex-grow p-2.5 text-xs border dark:bg-slate-900 rounded-lg border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100"
                  />
                  <button onClick={handleGenerateApiKey} className="px-3 py-2 text-xs font-bold bg-brand-600 hover:bg-brand-500 text-white rounded-lg cursor-pointer flex items-center gap-1">
                    <Plus className="h-4 w-4" /> Provision Key
                  </button>
                </div>

                <div className="space-y-2.5 pt-2">
                  <span className="block text-[10px] font-mono text-slate-400 uppercase">Active Platform Credentials</span>
                  {apiKeys.map(k => (
                    <div key={k.id} className="p-3 bg-white/80 dark:bg-slate-900/60 backdrop-blur-sm/60 border border-slate-200/60 dark:border-slate-800/60 rounded-lg shadow-sm backdrop-blur-sm transition-all flex items-center justify-between">
                      <div>
                        <div className="font-bold text-xs text-slate-900 dark:text-white">{k.name}</div>
                        <div className="text-[10px] font-mono text-slate-400 mt-0.5">{k.key} • Limit: {k.rateLimit} req/min</div>
                      </div>
                      {k.status === 'Active' ? (
                        <button
                          onClick={() => handleRevokeApiKey(k.id, k.name)}
                          className="text-[10px] text-danger-600 hover:underline cursor-pointer"
                        >
                          Revoke Key
                        </button>
                      ) : (
                        <span className="text-[9px] px-1.5 py-0.5 bg-slate-100 text-slate-400 rounded">REVOKED</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Webhooks block */}
              <div className="p-5 bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-800 rounded-xl space-y-4">
                <h4 className="text-xs font-bold font-sans uppercase text-slate-700 dark:text-slate-200">Register Outgoing Event Webhook</h4>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Endpoint URL (https://api.domain.com/callbacks)"
                    value={newWhUrl}
                    onChange={(e) => setNewWhUrl(e.target.value)}
                    className="flex-grow p-2.5 text-xs border dark:bg-slate-900 rounded-lg border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100"
                  />
                  <button onClick={handleCreateWebhook} className="px-3 py-2 text-xs font-bold bg-slate-800 text-white rounded-lg hover:bg-slate-700 cursor-pointer">
                    Register URL
                  </button>
                </div>

                <div className="space-y-2.5 pt-2">
                  <span className="block text-[10px] font-mono text-slate-400 uppercase">Registered Endpoints</span>
                  {webhooks.map(wh => (
                    <div key={wh.id} className="p-3 bg-white/80 dark:bg-slate-900/60 backdrop-blur-sm/60 border border-slate-200/60 dark:border-slate-800/60 rounded-lg shadow-sm backdrop-blur-sm transition-all flex items-center justify-between">
                      <div className="min-w-0 flex-1 pr-3">
                        <div className="text-xs font-mono text-slate-800 dark:text-slate-200 truncate">{wh.url}</div>
                        <div className="text-[9px] text-slate-400 font-sans mt-0.5">Events: {wh.events.join(', ')}</div>
                      </div>
                      <button
                        onClick={() => handleToggleWebhook(wh.id, wh.status)}
                        className={`text-[10px] font-bold px-2 py-0.5 rounded cursor-pointer ${
                          wh.status === 'Active' ? 'bg-success-50 text-success-600' : 'bg-slate-100 text-slate-400'
                        }`}
                      >
                        {wh.status}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 11: SYSTEM SETTINGS & REPORTS */}
        {activeSubTab === 'settings' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Settings parameters block */}
              <div className="lg:col-span-2 space-y-4">
                <h3 className="text-sm font-bold font-sans text-slate-800 dark:text-slate-100 uppercase tracking-wider">System-Wide Configuration Control</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-mono text-slate-500 uppercase">Platform Name Override</label>
                    <input
                      type="text"
                      value={sysSettings.platformName}
                      onChange={(e) => setSysSettings({ ...sysSettings, platformName: e.target.value })}
                      className="w-full p-2.5 mt-1 text-xs border border-slate-200 dark:border-slate-800 rounded-lg dark:bg-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-slate-500 uppercase">System Default Language</label>
                    <select
                      value={sysSettings.defaultLanguage}
                      onChange={(e) => setSysSettings({ ...sysSettings, defaultLanguage: e.target.value })}
                      className="w-full p-2.5 mt-1 text-xs border border-slate-200 dark:border-slate-800 rounded-lg dark:bg-slate-900"
                    >
                      <option value="English">English</option>
                      <option value="Hindi">Hindi (vernacular sync)</option>
                      <option value="Marathi">Marathi</option>
                      <option value="Spanish">Spanish</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-slate-500 uppercase">Session Idle Timeout (Minutes)</label>
                    <input
                      type="number"
                      value={sysSettings.sessionTimeout}
                      onChange={(e) => setSysSettings({ ...sysSettings, sessionTimeout: parseInt(e.target.value) || 30 })}
                      className="w-full p-2.5 mt-1 text-xs border border-slate-200 dark:border-slate-800 rounded-lg dark:bg-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-slate-500 uppercase">Passcode Complexity Level</label>
                    <select
                      value={sysSettings.pwdComplexity}
                      onChange={(e) => setSysSettings({ ...sysSettings, pwdComplexity: e.target.value })}
                      className="w-full p-2.5 mt-1 text-xs border border-slate-200 dark:border-slate-800 rounded-lg dark:bg-slate-900"
                    >
                      <option value="High">High (Include special characters + length 12)</option>
                      <option value="Medium">Medium (Alphanumeric + length 8)</option>
                      <option value="Standard">Standard (Length 6)</option>
                    </select>
                  </div>
                </div>

                <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-800 rounded-xl flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white font-sans">Maintenance & Upgrades Mode Toggles</h4>
                    <p className="text-[10px] text-slate-400 font-sans mt-0.5">Locks out general clinical access. Only platform super admins can connect and test queries.</p>
                  </div>
                  <button
                    onClick={() => {
                      const next = !sysSettings.maintenanceMode;
                      setSysSettings({ ...sysSettings, maintenanceMode: next });
                      logAction('PLATFORM_MAINTENANCE_TOGGLE', 'System', `Global platform maintenance mode set to ${next}`);
                    }}
                    className="text-brand-600 cursor-pointer"
                  >
                    {sysSettings.maintenanceMode ? <ToggleRight className="h-10 w-10 text-warning-500" /> : <ToggleLeft className="h-10 w-10 text-slate-300" />}
                  </button>
                </div>
              </div>

              {/* Reports Export block */}
              <div className="p-5 bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-800 rounded-xl space-y-4">
                <h3 className="text-xs font-bold font-sans uppercase tracking-widest text-slate-700 dark:text-slate-200">Platform Analytics PDF/CSV Exports</h3>
                
                <div className="space-y-3 pt-2">
                  <div>
                    <span className="block text-[10px] font-mono text-slate-400 uppercase">Practices Database Summary</span>
                    <div className="flex gap-1.5 mt-1.5">
                      <button onClick={() => handleExportSystemReport('practices', 'CSV')} className="flex-1 py-1 px-2 border rounded text-[10px] font-bold font-sans hover:bg-white/80 dark:bg-slate-900/60 backdrop-blur-sm dark:border-slate-800 cursor-pointer text-slate-700 dark:text-slate-300">CSV Sheet</button>
                      <button onClick={() => handleExportSystemReport('practices', 'Excel')} className="flex-1 py-1 px-2 border rounded text-[10px] font-bold font-sans hover:bg-white/80 dark:bg-slate-900/60 backdrop-blur-sm dark:border-slate-800 cursor-pointer text-slate-700 dark:text-slate-300">Excel</button>
                      <button onClick={() => handleExportSystemReport('practices', 'PDF')} className="flex-1 py-1 px-2 border rounded text-[10px] font-bold font-sans hover:bg-white/80 dark:bg-slate-900/60 backdrop-blur-sm dark:border-slate-800 cursor-pointer text-slate-700 dark:text-slate-300">PDF Report</button>
                    </div>
                  </div>

                  <div>
                    <span className="block text-[10px] font-mono text-slate-400 uppercase">SaaS Financials & Billings Sheets</span>
                    <div className="flex gap-1.5 mt-1.5">
                      <button onClick={() => handleExportSystemReport('revenue', 'CSV')} className="flex-1 py-1 px-2 border rounded text-[10px] font-bold font-sans hover:bg-white/80 dark:bg-slate-900/60 backdrop-blur-sm dark:border-slate-800 cursor-pointer text-slate-700 dark:text-slate-300">CSV Sheet</button>
                      <button onClick={() => handleExportSystemReport('revenue', 'Excel')} className="flex-1 py-1 px-2 border rounded text-[10px] font-bold font-sans hover:bg-white/80 dark:bg-slate-900/60 backdrop-blur-sm dark:border-slate-800 cursor-pointer text-slate-700 dark:text-slate-300">Excel</button>
                      <button onClick={() => handleExportSystemReport('revenue', 'PDF')} className="flex-1 py-1 px-2 border rounded text-[10px] font-bold font-sans hover:bg-white/80 dark:bg-slate-900/60 backdrop-blur-sm dark:border-slate-800 cursor-pointer text-slate-700 dark:text-slate-300">PDF Report</button>
                    </div>
                  </div>

                  <div>
                    <span className="block text-[10px] font-mono text-slate-400 uppercase">Global Health / Ingress Latency Sheets</span>
                    <div className="flex gap-1.5 mt-1.5">
                      <button onClick={() => handleExportSystemReport('health', 'CSV')} className="flex-1 py-1 px-2 border rounded text-[10px] font-bold font-sans hover:bg-white/80 dark:bg-slate-900/60 backdrop-blur-sm dark:border-slate-800 cursor-pointer text-slate-700 dark:text-slate-300">CSV Sheet</button>
                      <button onClick={() => handleExportSystemReport('health', 'Excel')} className="flex-1 py-1 px-2 border rounded text-[10px] font-bold font-sans hover:bg-white/80 dark:bg-slate-900/60 backdrop-blur-sm dark:border-slate-800 cursor-pointer text-slate-700 dark:text-slate-300">Excel</button>
                      <button onClick={() => handleExportSystemReport('health', 'PDF')} className="flex-1 py-1 px-2 border rounded text-[10px] font-bold font-sans hover:bg-white/80 dark:bg-slate-900/60 backdrop-blur-sm dark:border-slate-800 cursor-pointer text-slate-700 dark:text-slate-300">PDF Report</button>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  );
}
