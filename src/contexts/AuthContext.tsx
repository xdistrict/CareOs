/// <reference types="vite/client" />

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { UserProfile, UserRole, Clinic, ClinicSettings, AuditLog, SupabaseConfig, InvitedStaff } from '../types';
import { getSupabaseClient, resetSupabaseClient } from '../supabase/client';

interface AuthContextType {
  user: UserProfile | null;
  activeClinic: Clinic | null;
  supabaseConfig: SupabaseConfig;
  clinics: Clinic[];
  invitedStaff: InvitedStaff[];
  activeModules: string[];
  demoUsers: { [key in UserRole]: UserProfile };
  auditLogs: AuditLog[];
  settings: ClinicSettings | null;
  signIn: (role: UserRole) => void;
  signInWithEmail: (email: string, pass: string, rememberMe?: boolean) => Promise<void>;
  signUp: (email: string, pass: string, fullName: string, role: UserRole) => Promise<void>;
  signOut: () => void;
  forgotPassword: (email: string) => Promise<void>;
  resetPassword: (password: string) => Promise<void>;
  updateSupabaseConfig: (url: string, key: string) => void;
  logAction: (action: string, entity: string, details: string, entityId?: string) => void;
  updateSettings: (newSettings: Partial<ClinicSettings>) => void;
  switchClinic: (clinicId: string) => void;
  completeOnboarding: (clinicData: Omit<Clinic, 'id' | 'createdAt'>, settingsData: Omit<ClinicSettings, 'id' | 'clinicId' | 'updatedAt'>, modules: string[]) => Promise<void>;
  inviteStaffMember: (email: string, name: string, role: UserRole) => void;
  resendInvitation: (id: string) => void;
  updateProfile: (profile: Partial<UserProfile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Demo clinics
const DEMO_CLINICS: Clinic[] = [];

// Demo Users for each role
const DEMO_USERS: any = {};

// Default clinic settings
const DEFAULT_SETTINGS: ClinicSettings = {
  id: 'set-1',
  clinicId: 'c-1',
  currency: '₹ INR',
  timezone: 'Asia/Kolkata',
  taxNumber: 'GST-29AAAAA1111A1Z1',
  smsEnabled: true,
  emailEnabled: true,
  whatsappEnabled: false,
  autoBackup: true,
  updatedAt: new Date().toISOString(),
  openingHours: '09:00 - 18:00',
  workingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  appointmentDuration: 15,
  reminderTiming: '2 hours before',
  language: 'English',
  theme: 'light',
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('careos-user');
    return saved ? JSON.parse(saved) : null;
  });

  const [activeClinic, setActiveClinic] = useState<Clinic | null>(() => {
    const saved = localStorage.getItem('careos-clinic');
    return saved ? JSON.parse(saved) : DEMO_CLINICS[0];
  });

  const [settings, setSettings] = useState<ClinicSettings | null>(() => {
    const saved = localStorage.getItem('careos-settings');
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
  });

  const [clinics, setClinics] = useState<Clinic[]>(() => {
    const saved = localStorage.getItem('careos-clinics-list');
    return saved ? JSON.parse(saved) : DEMO_CLINICS;
  });

  const [invitedStaff, setInvitedStaff] = useState<InvitedStaff[]>(() => {
    const saved = localStorage.getItem('careos-invited-staff');
    return saved ? JSON.parse(saved) : [];
  });

  const [activeModules, setActiveModules] = useState<string[]>(() => {
    const saved = localStorage.getItem('careos-active-modules');
    return saved ? JSON.parse(saved) : ['Vitals', 'Clinical Notes', 'Prescriptions', 'Follow-ups'];
  });

  const [supabaseConfig, setSupabaseConfig] = useState<SupabaseConfig>(() => {
    const isProd = import.meta.env.PROD;
    
    const saved = localStorage.getItem('careos-supabase-config');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (isProd) {
        parsed.useMock = false; // Force disable in production
      }
      return parsed;
    }
    
    const envUrl = import.meta.env.VITE_SUPABASE_URL || '';
    const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
    
    const isMissingKeys = envUrl.length === 0 || envKey.length === 0;
console.log("VITE_SUPABASE_URL:", envUrl);
console.log("IS_MISSING_KEYS:", isMissingKeys);

    return {
      url: envUrl,
      anonKey: envKey,
      isConnected: !isMissingKeys,
      useMock: false, 
    };
  });

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    const saved = localStorage.getItem('careos-audit-logs');
    if (saved) return JSON.parse(saved);
    
    return [
      {
        id: 'log-0',
        userId: 'system',
        userName: 'System Initialization',
        userRole: 'Admin',
        action: 'SYSTEM_BOOT',
        entity: 'System',
        ipAddress: '127.0.0.1',
        details: 'CareOS foundation core services initialized successfully.',
        createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
      },
    ];
  });

const mapDbRoleToFrontend = (dbRole: string): UserRole => {
  switch (dbRole) {
    case 'super_admin': return 'Admin';
    case 'practice_owner': return 'Clinic Owner';
    case 'doctor': return 'Doctor';
    case 'receptionist': return 'Receptionist';
    case 'assistant': return 'Assistant';
    case 'lab_technician': return 'Lab Technician';
    case 'accountant': return 'Accountant';
    default: return 'Clinic Owner';
  }
};

const mapFrontendRoleToDb = (feRole: UserRole): string => {
  switch (feRole) {
    case 'Admin': return 'super_admin';
    case 'Clinic Owner': return 'practice_owner';
    case 'Doctor': return 'doctor';
    case 'Receptionist': return 'receptionist';
    case 'Assistant': return 'assistant';
    case 'Lab Technician': return 'lab_technician';
    case 'Accountant': return 'accountant';
    default: return 'practice_owner';
  }
};

  // Track live Supabase authentication state
  useEffect(() => {
    let subscription: any = null;

    const setupAuthListener = async () => {
      if (supabaseConfig.isConnected ) {
        const supabase = await getSupabaseClient();
        if (supabase) {
          // Also check getSession on mount
          supabase.auth.getSession().then(({ data: { session } }) => {
            if (session) {
              handleAuthChange('INITIAL_SESSION', session);
            }
          });

          const handleAuthChange = async (event: string, session: any) => {
console.log('AUTH STATE CHANGED:', event, session?.user?.id);
            if (session?.user) {
              let dbRole = session.user.user_metadata?.role || 'practice_owner';
              let fullName = session.user.user_metadata?.fullName || 'Practitioner';
              let clinicId = session.user.user_metadata?.clinicId || null;
              let avatarUrl = session.user.user_metadata?.avatarUrl || '';
              let phone = session.user.phone || '';

              try {
                const { data: profile } = await supabase
                  .from('profiles')
                  .select('*')
                  .eq('id', session.user.id)
                  .maybeSingle();
                if (profile) {
                  dbRole = profile.role;
                  fullName = profile.full_name;
                  clinicId = profile.clinic_id;
                  avatarUrl = profile.avatar_url;
                  phone = profile.phone || '';
                }
              } catch (profileErr) {
                console.error('Failed to load live profile from profiles table:', profileErr);
              }

              // Map Supabase User to UserProfile
              const uProfile: UserProfile = {
                id: session.user.id,
                email: session.user.email || '',
                fullName,
                role: mapDbRoleToFrontend(dbRole),
                clinicId,
                avatarUrl: avatarUrl || `https://api.dicebear.com/7.x/adventurer/svg?seed=${session.user.email}`,
                phone,
                status: 'active',
                createdAt: session.user.created_at,
              };
              console.log('SETTING USER PROFILE', uProfile); setUser(uProfile);

              // Set active clinic if clinicId exists
              if (clinicId) {
                try {
                  const { data: clinic } = await supabase
                    .from('clinics')
                    .select('*')
                    .eq('id', clinicId)
                    .maybeSingle();
                  if (clinic) {
                    setActiveClinic({
                      id: clinic.id,
                      name: clinic.name,
                      slug: clinic.slug,
                      address: clinic.address || '',
                      phone: clinic.phone || '',
                      email: clinic.email || '',
                      plan: clinic.plan,
                      status: clinic.status,
                      createdAt: clinic.created_at,
                    });
                  }
                } catch (clinicErr) {
                  console.error('Failed to load clinic in auth listener:', clinicErr);
                }
              }

              logAction('AUTH_SESSION_SYNC', 'Session', `Session synchronized via Supabase. Event: ${event}`);
            } else if (event === 'SIGNED_OUT') {
              setUser(null);
              setActiveClinic(null);
            }
          };
          const { data } = supabase.auth.onAuthStateChange(handleAuthChange);
          subscription = data.subscription;
        }
      }
    };

    setupAuthListener();

    return () => {
      if (subscription) {
        subscription.unsubscribe();
      }
    };
  }, [supabaseConfig]);

  // Synchronize localStorage with local states
  useEffect(() => {
    if (user) {
      localStorage.setItem('careos-user', JSON.stringify(user));
    } else {
      localStorage.removeItem('careos-user');
    }
  }, [user]);

  useEffect(() => {
    if (activeClinic) {
      localStorage.setItem('careos-clinic', JSON.stringify(activeClinic));
    } else {
      localStorage.removeItem('careos-clinic');
    }
  }, [activeClinic]);

  useEffect(() => {
    if (settings) {
      localStorage.setItem('careos-settings', JSON.stringify(settings));
    }
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('careos-clinics-list', JSON.stringify(clinics));
  }, [clinics]);

  useEffect(() => {
    localStorage.setItem('careos-invited-staff', JSON.stringify(invitedStaff));
  }, [invitedStaff]);

  useEffect(() => {
    localStorage.setItem('careos-active-modules', JSON.stringify(activeModules));
  }, [activeModules]);

  useEffect(() => {
    localStorage.setItem('careos-supabase-config', JSON.stringify(supabaseConfig));
    localStorage.setItem('careos-supabase-url', supabaseConfig.url);
    localStorage.setItem('careos-supabase-anon-key', supabaseConfig.anonKey);
    resetSupabaseClient();
  }, [supabaseConfig]);

  useEffect(() => {
    localStorage.setItem('careos-audit-logs', JSON.stringify(auditLogs));
  }, [auditLogs]);

  const logAction = (action: string, entity: string, details: string, entityId?: string) => {
    const newLog: AuditLog = {
      id: `log-${Math.random().toString(36).substring(2, 9)}`,
      userId: user?.id || 'anonymous',
      userName: user?.fullName || 'Anonymous User',
      userRole: user?.role || 'Receptionist',
      action,
      entity,
      entityId,
      clinicId: user?.clinicId || activeClinic?.id || null,
      ipAddress: '192.168.1.105',
      deviceInfo: typeof navigator !== 'undefined' ? navigator.userAgent : 'Server Environment',
      details,
      createdAt: new Date().toISOString(),
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  const signIn = (role: UserRole) => {
    const profile = DEMO_USERS[role];
    
    const previousRole = user?.role;
    setUser(profile);
    
    // Bind to clinic if applicable
    if (profile.clinicId) {
      const match = clinics.find((c) => c.id === profile.clinicId);
      if (match) setActiveClinic(match);
    } else {
      setActiveClinic(null); 
    }

    logAction('AUTH_SIGN_IN', 'Session', `User signed in successfully with role ${role} (Preserved Preset Mode).`);
    if (previousRole && previousRole !== role) {
      logAction('ROLE_CHANGED', 'User', `User role switched from ${previousRole} to ${role}`, profile.id);
    }
  };

  const signInWithEmail = async (email: string, pass: string, rememberMe?: boolean) => {
    logAction('AUTH_ATTEMPT', 'Session', `Initiating sign-in challenge for ${email}`);
    const supabase = await getSupabaseClient();
    if (!supabase) {
      throw new Error('Supabase client is not available. Please configure database credentials.');
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: pass,
    });
    if (error) {
      logAction('AUTH_FAILURE', 'Session', `Supabase authenticaton rejected credentials: ${error.message}`);
      throw error;
    }
    logAction('AUTH_SUCCESS', 'Session', `Supabase session established for user UID: ${data.user?.id}`);
    
    // Manually force state update to fix race conditions with onAuthStateChange
    if (data.session) {
      let dbRole = data.session.user.user_metadata?.role || 'practice_owner';
      let fullName = data.session.user.user_metadata?.fullName || 'Practitioner';
      let clinicId = data.session.user.user_metadata?.clinicId || null;
      let avatarUrl = data.session.user.user_metadata?.avatarUrl || '';
      let phone = data.session.user.phone || '';
      
      try {
        const { data: profile, error } = await supabase.from('profiles').select('*').eq('id', data.session.user.id).maybeSingle();
        if (error && error.code === 'PGRST205') {
          console.warn('Profiles table missing, using session metadata.');
        }
        if (profile) {
          dbRole = profile.role;
          fullName = profile.full_name;
          clinicId = profile.clinic_id;
          avatarUrl = profile.avatar_url;
          phone = profile.phone || '';
        }
      } catch (e) {
        console.error("Profile fetch failed, using session metadata", e);
      }
      
      const uProfile: UserProfile = {
        id: data.session.user.id,
        email: data.session.user.email || '',
        fullName,
        role: mapDbRoleToFrontend(dbRole),
        clinicId,
        avatarUrl: avatarUrl || `https://api.dicebear.com/7.x/adventurer/svg?seed=${data.session.user.email}`,
        phone,
        status: 'active',
        createdAt: data.session.user.created_at,
      };
      setUser(uProfile);
    }
  };

  const signUp = async (email: string, pass: string, fullName: string, role: UserRole) => {
    logAction('AUTH_SIGNUP_ATTEMPT', 'Session', `Signing up new account: ${email}`);
    const supabase = await getSupabaseClient();
    if (!supabase) {
      throw new Error('Supabase client is not available. Please configure database credentials.');
    }
    const { data, error } = await supabase.auth.signUp({
      email,
      password: pass,
      options: {
        data: {
          fullName,
          role: mapFrontendRoleToDb(role),
          clinicId: null,
        }
      }
    });
    if (error) {
      logAction('AUTH_SIGNUP_FAILURE', 'Session', `Supabase rejected Sign Up: ${error.message}`);
      throw error;
    }
    logAction('AUTH_SIGNUP_SUCCESS', 'Session', `Supabase signed up user successfully: UID ${data.user?.id}`);
    
    // Manually force state update
    if (data.session) {
      try {
        const uProfile: UserProfile = {
          id: data.session.user.id,
          email: data.session.user.email || '',
          fullName,
          role,
          clinicId: null,
          avatarUrl: `https://api.dicebear.com/7.x/adventurer/svg?seed=${data.session.user.email}`,
          phone: '',
          status: 'active',
          createdAt: data.session.user.created_at,
        };
        setUser(uProfile);
      } catch (e) {
        console.error("Manual user sync failed", e);
      }
    }
  };

  const signOut = () => {
    if (user) {
      logAction('AUTH_SIGN_OUT', 'Session', `User ${user.fullName} signed out.`);
    }
    getSupabaseClient().then((supabase) => {
      if (supabase) supabase.auth.signOut();
    });
    setUser(null);
    setActiveClinic(null);
  };

  const forgotPassword = async (email: string) => {
    logAction('AUTH_RESET_REQUEST', 'Session', `Sent OTP / Passkey reset link to ${email}`);
    
    if (supabaseConfig.isConnected ) {
      const supabase = await getSupabaseClient();
      if (supabase) {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin,
        });
        if (error) throw error;
        return;
      }
    }
  };

  const resetPassword = async (password: string) => {
    logAction('AUTH_RESET_CONFIRM', 'Session', `Password modified securely.`);

    if (supabaseConfig.isConnected ) {
      const supabase = await getSupabaseClient();
      if (supabase) {
        const { error } = await supabase.auth.updateUser({ password });
        if (error) throw error;
        return;
      }
    }
  };

  const updateSupabaseConfig = (url: string, anonKey: string) => {
    const isConnected = (url || '').trim().length > 0 && (anonKey || '').trim().length > 0;
    setSupabaseConfig({ url, anonKey, isConnected });
    logAction(
      'SUPABASE_CONFIG_UPDATE',
      'SystemSettings',
      `Supabase credentials updated. Connected: ${isConnected}. `
    );
  };

  const updateSettings = (newSettings: Partial<ClinicSettings>) => {
    setSettings((prev) => {
      const updated = prev 
        ? { ...prev, ...newSettings, updatedAt: new Date().toISOString() }
        : { ...DEFAULT_SETTINGS, ...newSettings, updatedAt: new Date().toISOString() };
      logAction('SETTINGS_CHANGED', 'ClinicSettings', 'Clinic parameters updated successfully.');
      return updated;
    });
  };

  const switchClinic = (clinicId: string) => {
    const target = clinics.find((c) => c.id === clinicId);
    if (target) {
      setActiveClinic(target);
      logAction('CLINIC_SWITCH', 'Clinic', `Switched active clinic context to: ${target.name}`);
    }
  };

  const completeOnboarding = async (
    clinicData: Omit<Clinic, 'id' | 'createdAt'>,
    settingsData: Omit<ClinicSettings, 'id' | 'clinicId' | 'updatedAt'>,
    modules: string[]
  ) => {
    if (supabaseConfig.isConnected ) {
      const supabase = await getSupabaseClient();
      if (supabase && user) {
        // Insert clinic
        const { data: clinic, error: clinicErr } = await supabase
          .from('clinics')
          .insert({
            name: clinicData.name,
            slug: clinicData.slug,
            address: clinicData.address,
            phone: clinicData.phone,
            email: clinicData.email,
            plan: clinicData.plan || 'free',
            status: 'active',
          })
          .select()
          .maybeSingle();

        if (clinicErr) {
          logAction('CLINIC_ONBOARD_ERR', 'Onboarding', `Clinic registration failed in Supabase: ${clinicErr.message}`);
          throw clinicErr;
        }

        // Insert settings
        const { error: settingsErr } = await supabase
          .from('settings')
          .insert({
            clinic_id: clinic.id,
            currency: settingsData.currency || 'USD',
            timezone: settingsData.timezone || 'UTC',
            tax_number: settingsData.taxNumber || '',
            logo_url: settingsData.logoUrl || '',
            sms_enabled: settingsData.smsEnabled || false,
            email_enabled: settingsData.emailEnabled || true,
            whatsapp_enabled: settingsData.whatsappEnabled || false,
            auto_backup: settingsData.autoBackup || true,
          });

        if (settingsErr) {
          logAction('CLINIC_SETTINGS_ERR', 'Onboarding', `Clinic settings insert failed in Supabase: ${settingsErr.message}`);
        }

        // Update user profile in Supabase to link with clinic_id
        const { error: profileErr } = await supabase
          .from('profiles')
          .update({ clinic_id: clinic.id })
          .eq('id', user.id);

        if (profileErr) {
          logAction('CLINIC_PROFILE_ERR', 'Onboarding', `Binding clinic_id to profile failed in Supabase: ${profileErr.message}`);
        }

        // Update user metadata in auth for redundancy
        await supabase.auth.updateUser({
          data: { clinicId: clinic.id }
        });

        const newClinic: Clinic = {
          id: clinic.id,
          name: clinic.name,
          slug: clinic.slug,
          address: clinic.address || '',
          phone: clinic.phone || '',
          email: clinic.email || '',
          plan: clinic.plan,
          status: clinic.status,
          createdAt: clinic.created_at,
        };

        const newSettings: ClinicSettings = {
          id: clinic.id,
          clinicId: clinic.id,
          currency: settingsData.currency || 'USD',
          timezone: settingsData.timezone || 'UTC',
          taxNumber: settingsData.taxNumber || '',
          logoUrl: settingsData.logoUrl || '',
          smsEnabled: settingsData.smsEnabled || false,
          emailEnabled: settingsData.emailEnabled || true,
          whatsappEnabled: settingsData.whatsappEnabled || false,
          autoBackup: settingsData.autoBackup || true,
          updatedAt: new Date().toISOString(),
        };

        setClinics((prev) => [...prev, newClinic]);
        setActiveClinic(newClinic);
        setSettings(newSettings);
        setActiveModules(modules);
        setUser((prev) => prev ? { ...prev, clinicId: clinic.id } : null);

        logAction(
          'CLINIC_ONBOARD',
          'Onboarding',
          `Practice onboarding complete (LIVE). Clinic Name: ${clinic.name}.`
        );
        return;
      }
    }

    const newClinicId = `c-${Math.random().toString(36).substring(2, 9)}`;
    const newClinic: Clinic = {
      ...clinicData,
      id: newClinicId,
      createdAt: new Date().toISOString(),
    };

    const newSettings: ClinicSettings = {
      ...settingsData,
      id: `set-${Math.random().toString(36).substring(2, 9)}`,
      clinicId: newClinicId,
      updatedAt: new Date().toISOString(),
    };

    // Update list of clinics
    setClinics((prev) => [...prev, newClinic]);
    setActiveClinic(newClinic);
    setSettings(newSettings);
    setActiveModules(modules);

    // Bind user to newly created practice
    if (user) {
      const updatedUser = { ...user, clinicId: newClinicId };
      setUser(updatedUser);
    }

    logAction(
      'CLINIC_ONBOARD',
      'Onboarding',
      `Practice onboarding complete. Clinic Name: ${clinicData.name}. Enabled medical modules: ${modules.join(', ')}`
    );
  };

  const inviteStaffMember = (email: string, name: string, role: UserRole) => {
    const clinicId = activeClinic?.id || 'c-temp';
    const id = `inv-${Math.random().toString(36).substring(2, 9)}`;
    const inviteLink = `${window.location.origin}/invite?id=${id}&clinic=${clinicId}`;
    
    const newInvite: InvitedStaff = {
      id,
      clinicId,
      email,
      name,
      role,
      status: 'pending',
      inviteLink,
      createdAt: new Date().toISOString(),
    };

    setInvitedStaff((prev) => [newInvite, ...prev]);
    logAction('STAFF_INVITE', 'Onboarding', `Generated clinical invitation link for ${name} (${role})`);
  };

  const resendInvitation = (id: string) => {
    setInvitedStaff((prev) =>
      prev.map((inv) => {
        if (inv.id === id) {
          logAction('STAFF_INVITE_RESEND', 'Onboarding', `Resent credentials invitation to ${inv.email}`);
          return { ...inv, status: 'sent', createdAt: new Date().toISOString() };
        }
        return inv;
      })
    );
  };

  const updateProfile = async (profile: Partial<UserProfile>) => {
    if (user) {
      if (supabaseConfig.isConnected ) {
        const supabase = await getSupabaseClient();
        if (supabase) {
          const { error } = await supabase
            .from('profiles')
            .update({
              full_name: profile.fullName,
              avatar_url: profile.avatarUrl,
              phone: profile.phone,
            })
            .eq('id', user.id);
          if (error) {
            logAction('USER_PROFILE_UPDATE_ERR', 'UserProfile', `Supabase update failed: ${error.message}`);
            throw error;
          }
        }
      }
      setUser((prev) => (prev ? { ...prev, ...profile } : null));
      logAction('USER_PROFILE_UPDATE', 'UserProfile', 'User modified personal profile settings.');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        activeClinic,
        supabaseConfig,
        clinics,
        invitedStaff,
        activeModules,
        demoUsers: DEMO_USERS,
        auditLogs,
        settings,
        signIn,
        signInWithEmail,
        signUp,
        signOut,
        forgotPassword,
        resetPassword,
        updateSupabaseConfig,
        logAction,
        updateSettings,
        switchClinic,
        completeOnboarding,
        inviteStaffMember,
        resendInvitation,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
