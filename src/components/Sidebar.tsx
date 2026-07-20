import { useAuth } from '../contexts/AuthContext';
import { UserRole } from '../types';
import { CareOSLogo, CareOSSymbol } from './Logo';
import {
  Activity,
  Calendar,
  Layers,
  Server,
  Settings,
  Database,
  FileSpreadsheet,
  Package,
  FileHeart,
  Pill,
  History,
  LogOut,
  ShieldAlert,
  Grid,
  CreditCard,
  FlaskConical,
  Users
} from 'lucide-react';
import { motion } from 'framer-motion';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tabId: string) => void;
  isOpen: boolean;
  onClose: () => void;
  isCollapsed?: boolean;
}

interface NavItem {
  id: string;
  label: string;
  icon: any;
  roles: UserRole[] | 'all';
}

export default function Sidebar({ activeTab, setActiveTab, isOpen, onClose, isCollapsed = false }: SidebarProps) {
  const { user, signOut } = useAuth();
  
  if (!user) return null;

  const NAV_ITEMS: NavItem[] = [
    { id: 'overview', label: 'Overview', icon: Grid, roles: 'all' },
    { id: 'patients', label: 'Patients', icon: Users, roles: ['Doctor', 'Assistant', 'Receptionist', 'Clinic Owner'] },
    { id: 'billing', label: 'Billing', icon: CreditCard, roles: ['Admin', 'Accountant', 'Clinic Owner', 'Receptionist'] },
    { id: 'laboratory', label: 'Laboratory', icon: FlaskConical, roles: ['Doctor', 'Assistant', 'Admin', 'Clinic Owner'] },
    { id: 'inventory', label: 'Inventory', icon: Package, roles: ['Admin', 'Clinic Owner', 'Assistant'] },
  ];

  const SETTINGS_ITEMS: NavItem[] = [
    { id: 'settings', label: 'Settings', icon: Settings, roles: ['Admin', 'Clinic Owner', 'Doctor'] },
  ];
  
  const ADMIN_ITEMS: NavItem[] = [
    { id: 'superadmin', label: 'Super Admin', icon: ShieldAlert, roles: ['Admin', 'Clinic Owner'] },
    { id: 'schema', label: 'Schema Builder', icon: Database, roles: ['Admin', 'Clinic Owner'] },
    { id: 'health', label: 'System Health', icon: Server, roles: ['Admin', 'Clinic Owner'] },
    { id: 'audits', label: 'Audit Logs', icon: FileSpreadsheet, roles: ['Admin', 'Accountant', 'Clinic Owner'] },
  ];

  const renderNavItems = (items: NavItem[]) => {
    return items
      .filter(item => item.roles === 'all' || item.roles.includes(user.role))
      .map(item => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        
        return (
          <button
            key={item.id}
            onClick={() => {
              setActiveTab(item.id);
              if (window.innerWidth < 1024) onClose();
            }}
            className={`relative flex items-center w-full px-3 py-2.5 mb-1 rounded-xl cursor-pointer outline-none transition-all duration-200 group ${
              isActive 
                ? 'text-brand-600 dark:text-brand-400 font-semibold' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100/50 dark:hover:bg-slate-800/50'
            }`}
            title={isCollapsed ? item.label : undefined}
          >
            {isActive && (
              <motion.div
                layoutId="active-nav"
                className="absolute inset-0 bg-brand-50 dark:bg-brand-500/10 rounded-xl"
                initial={false}
                transition={{ type: "spring", stiffness: 350, damping: 30 }}
              />
            )}
            <div className="relative z-10 flex items-center w-full">
              <Icon className={`h-5 w-5 shrink-0 ${isActive ? 'text-brand-600 dark:text-brand-400' : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300'}`} />
              {!isCollapsed && (
                <span className="ml-3 text-sm tracking-wide truncate">{item.label}</span>
              )}
            </div>
          </button>
        );
      });
  };

  const adminItems = renderNavItems(ADMIN_ITEMS);
  const settingsItems = renderNavItems(SETTINGS_ITEMS);

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar container */}
      <aside 
        className={`
          fixed lg:static inset-y-0 left-0 z-50 
          flex flex-col 
          bg-white/80 dark:bg-slate-950/80 backdrop-blur-2xl
          border-r border-slate-200/60 dark:border-slate-800/60
          transition-all duration-300 ease-in-out
          ${isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0 shadow-none'}
          ${isCollapsed ? 'w-20' : 'w-64'}
        `}
      >
        <div className={`flex items-center h-16 shrink-0 border-b border-slate-200/50 dark:border-slate-800/50 ${isCollapsed ? 'justify-center' : 'px-6'}`}>
          {isCollapsed ? (
            <CareOSSymbol className="h-7 text-brand-600" />
          ) : (
            <div className="flex items-center gap-2.5">
              <CareOSSymbol className="h-6 text-brand-600" />
              <span className="font-display font-semibold text-lg tracking-tight text-slate-900 dark:text-white">
                Care<span className="text-brand-600">OS</span>
              </span>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto overflow-x-hidden p-3 custom-scrollbar">
          <div className="space-y-6">
            <div>
              {!isCollapsed && (
                <div className="px-3 mb-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">Main</div>
              )}
              <div className="flex flex-col">
                {renderNavItems(NAV_ITEMS)}
              </div>
            </div>

            {settingsItems.length > 0 && (
              <div>
                {!isCollapsed && (
                  <div className="px-3 mb-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">Configuration</div>
                )}
                <div className="flex flex-col">
                  {settingsItems}
                </div>
              </div>
            )}

            {adminItems.length > 0 && (
              <div>
                {!isCollapsed && (
                  <div className="px-3 mb-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">Administration</div>
                )}
                <div className="flex flex-col">
                  {adminItems}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="p-4 border-t border-slate-200/50 dark:border-slate-800/50">
          <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3'} p-2 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/50 dark:border-slate-800/50`}>
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-brand-500 to-teal-400 flex items-center justify-center text-white font-bold text-sm shrink-0 shadow-inner">
              {`${user?.fullName ?? user?.email ?? "U"}`.trim().charAt(0).toUpperCase()}
            </div>
            {!isCollapsed && (
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-slate-900 tracking-tight dark:text-white truncate">{(user?.fullName || 'User')}</div>
                <div className="text-[10px] font-medium text-slate-500 uppercase tracking-wider truncate">{user.role}</div>
              </div>
            )}
            {!isCollapsed && (
              <button 
                onClick={signOut}
                className="p-1.5 text-slate-400 hover:text-danger-500 hover:bg-danger-50 dark:hover:bg-danger-500/10 rounded-lg transition-colors"
                title="Log out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
          {isCollapsed && (
            <div className="mt-2 flex justify-center">
               <button 
                onClick={signOut}
                className="p-2 text-slate-400 hover:text-danger-500 hover:bg-danger-50 dark:hover:bg-danger-500/10 rounded-lg transition-colors w-full flex justify-center"
                title="Log out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
