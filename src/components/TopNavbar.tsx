import React, { useState, useEffect, useRef } from 'react';
import { 
  Bell, Search, Menu, Sparkles, Building2, Sun, Moon, Laptop, ChevronDown, Check, Trash2, X, Command
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { dbService } from '../lib/dbService';
import { motion, AnimatePresence } from 'framer-motion';

interface TopNavbarProps {
  onOpenSearch: () => void;
  toggleSidebar: () => void;
  isSidebarCollapsed: boolean;
  toggleSidebarCollapse: () => void;
  activeTab: string;
  toggleAiCopilot: () => void;
}

export default function TopNavbar({ 
  onOpenSearch, 
  toggleSidebar, 
  isSidebarCollapsed, 
  toggleSidebarCollapse,
  activeTab,
  toggleAiCopilot
}: TopNavbarProps) {
  const { user, activeClinic, supabaseConfig } = useAuth();
  const isOnline = supabaseConfig.isConnected;
  const { theme, setTheme } = useTheme();
  
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isThemeOpen, setIsThemeOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<'all' | 'appointment' | 'billing' | 'lab' | 'system'>('all');
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
    const fetchNotifications = async () => {
      const notifs = await dbService.getNotifications();
      setNotifications(notifs.sort((a, b) => (b.createdAt ? new Date(b.createdAt).getTime() : 0) - (a.createdAt ? new Date(a.createdAt).getTime() : 0)));
    };
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 15000);
    return () => clearInterval(interval);
  }, [user]);

  const unreadCount = notifications.filter(n => !n.read).length;
  const filteredNotifications = notifications.filter(n => activeCategory === 'all' || n.category === activeCategory);

  const formatTabName = (tab: string) => {
    const map: Record<string, string> = {
      'overview': 'Dashboard',
      'superadmin': 'Super Admin',
      'patients': 'Patients',
      'billing': 'Billing & Invoices',
      'inventory': 'Inventory',
      'laboratory': 'Laboratory',
      'schema': 'Database Schema',
      'health': 'System Health',
      'audits': 'Audit Logs',
      'settings': 'Settings'
    };
    return map[tab] || String(tab || '').charAt(0).toUpperCase() + (tab || '').slice(1);
  };

  const markAllRead = async () => {
    await dbService.markAllNotificationsRead();
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const clearNotifications = async () => {
    await dbService.clearAllNotifications();
    setNotifications([]);
  };

  if (!mounted) return null;

  return (
    <header className="sticky top-0 z-40 h-16 bg-white/80 dark:bg-slate-950/80 backdrop-blur-2xl border-b border-slate-200/50 dark:border-slate-800/50 flex items-center justify-between px-4 sm:px-6 transition-all duration-300">
      <div className="flex items-center gap-3 md:gap-5 flex-1 min-w-0">
        <button 
          onClick={toggleSidebar} 
          className="lg:hidden p-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>

        <button 
          onClick={toggleSidebarCollapse} 
          className="hidden lg:flex p-2 text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="hidden sm:flex items-center gap-2">
          <span className="font-display text-lg sm:text-xl font-display font-semibold tracking-tight text-slate-900 dark:text-white truncate">
            {formatTabName(activeTab)}
          </span>
          {activeClinic && (
            <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 dark:bg-slate-800/60 rounded-full border border-slate-200 dark:border-slate-700/50">
              <Building2 className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300 truncate max-w-[120px]">{activeClinic.name}</span>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 md:gap-3 flex-shrink-0">
        <button
          onClick={onOpenSearch}
          className="hidden sm:flex items-center gap-3 px-5 py-2.5 md:px-4 md:py-2 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl transition-all duration-200 group w-[240px] text-left"
        >
          <Search className="w-4 h-4 text-slate-400 group-hover:text-brand-500 transition-colors" />
          <span className="text-sm text-slate-500 flex-1 truncate">Search...</span>
          <div className="hidden lg:flex items-center gap-1 text-[10px] font-medium text-slate-400 px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-700">
            <Command className="w-3 h-3" />
            <span>K</span>
          </div>
        </button>

        <button
          onClick={onOpenSearch}
          className="sm:hidden p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
        >
          <Search className="w-5 h-5" />
        </button>

        <button 
          onClick={toggleAiCopilot}
          className="relative flex items-center justify-center p-2 md:px-3 md:py-2 bg-gradient-to-tr from-brand-600 to-brand-400 hover:from-brand-500 hover:to-brand-300 text-white rounded-xl shadow-[0_4px_14px_0_rgba(99,102,241,0.39)] transition-all transform hover:scale-[1.02] active:scale-[0.98]"
          title="CareOS AI Copilot"
        >
          <Sparkles className="w-5 h-5 md:w-4 md:h-4" />
          <span className="hidden md:inline-block ml-2 text-sm font-semibold">AI Copilot</span>
        </button>

        <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 mx-1 hidden sm:block"></div>

        <div className="relative hidden sm:block">
          <button
            onClick={() => {
              setIsThemeOpen(!isThemeOpen);
              setIsNotificationsOpen(false);
            }}
            className="p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
          >
            {theme === 'dark' ? <Moon className="w-5 h-5" /> : theme === 'light' ? <Sun className="w-5 h-5" /> : <Laptop className="w-5 h-5" />}
          </button>
          
          <AnimatePresence>
            {isThemeOpen && (
              <motion.div 
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-premium dark:shadow-premium-dark p-2 z-50 origin-top-right"
              >
                {[
                  { name: 'Light', value: 'light' as const, icon: Sun },
                  { name: 'Dark', value: 'dark' as const, icon: Moon },
                  { name: 'System', value: 'system' as const, icon: Laptop }
                ].map((item) => {
                  const Icon = item.icon;
                  const isSelected = theme === item.value;
                  return (
                    <button
                      key={item.value}
                      onClick={() => { setTheme(item.value); setIsThemeOpen(false); }}
                      className={`flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm transition-colors ${isSelected ? 'bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400 font-medium' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                    >
                      <Icon className={`w-4 h-4 ${isSelected ? 'text-brand-500' : 'text-slate-400'}`} />
                      <span className="flex-1 text-left">{item.name}</span>
                      {isSelected && <Check className="w-4 h-4 text-brand-500" />}
                    </button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="relative">
          <button
            onClick={() => {
              setIsNotificationsOpen(!isNotificationsOpen);
              setIsThemeOpen(false);
            }}
            className="relative p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-danger-500 ring-2 ring-white dark:ring-slate-950" />
            )}
          </button>
          
          <AnimatePresence>
            {isNotificationsOpen && (
              <motion.div 
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-premium dark:shadow-premium-dark overflow-hidden z-50 origin-top-right flex flex-col max-h-[500px]"
              >
                <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800">
                  <h3 className="font-semibold text-slate-900 tracking-tight dark:text-white">Notifications</h3>
                  <div className="flex items-center gap-3">
                    {unreadCount > 0 && (
                      <button onClick={markAllRead} className="text-xs text-brand-600 dark:text-brand-400 hover:underline font-medium">Mark all read</button>
                    )}
                    {notifications.length > 0 && (
                      <button onClick={clearNotifications} className="text-slate-400 hover:text-danger-500 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
                
                <div className="flex px-2 py-1 gap-1 border-b border-slate-100 dark:border-slate-800 overflow-x-auto custom-scrollbar">
                  {(['all', 'appointment', 'billing', 'lab', 'system'] as const).map(cat => (
                    <button
                      key={cat}
                      onClick={() => setActiveCategory(cat)}
                      className={`px-5 py-2.5 text-xs font-medium rounded-lg capitalize whitespace-nowrap transition-colors ${activeCategory === cat ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="flex-1 overflow-y-auto">
                  {filteredNotifications.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                      <div className="w-12 h-12 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mb-3">
                        <Bell className="w-6 h-6 text-slate-400" />
                      </div>
                      <p className="text-sm font-medium text-slate-900 dark:text-white">No notifications</p>
                      <p className="text-xs text-slate-500 mt-1">You're all caught up!</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100 dark:divide-slate-800/50">
                      {filteredNotifications.map(n => (
                        <div 
                          key={n.id}
                          onClick={() => dbService.markNotificationRead(n.id)}
                          className={`p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer ${!n.read ? 'bg-brand-50/30 dark:bg-brand-900/10' : ''}`}
                        >
                          <div className="flex justify-between items-start mb-1">
                            <span className="text-[10px] font-semibold text-brand-600 dark:text-brand-400 uppercase tracking-wider">{n.type}</span>
                            <span className="text-[10px] text-slate-400">{new Date(n.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                          </div>
                          <h4 className="text-sm font-medium text-slate-900 dark:text-white mb-0.5">{n.title}</h4>
                          <p className="text-xs text-slate-500 line-clamp-2">{n.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 mx-1 hidden sm:block"></div>

        {user && (
          <div className="flex items-center gap-2.5 ml-1 sm:ml-0">
            
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-tr from-brand-500 to-brand-300 flex items-center justify-center text-white font-bold text-sm shadow-inner cursor-pointer hover:shadow-md transition-shadow">
              {user.avatarUrl ? (
                <img src={user.avatarUrl} alt={user.fullName} referrerPolicy="no-referrer" className="w-full h-full rounded-full object-cover" />
              ) : (
                <span className="opacity-90">{String(user?.fullName || user?.email || 'U').charAt(0).toUpperCase()}</span>
              )}
            </div>

          </div>
        )}
      </div>
    </header>
  );
}
