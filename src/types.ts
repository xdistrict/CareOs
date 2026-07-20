/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole =
  | 'Admin'
  | 'Clinic Owner'
  | 'Doctor'
  | 'Receptionist'
  | 'Assistant'
  | 'Lab Technician'
  | 'Accountant';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  clinicId: string | null;
  avatarUrl?: string;
  phone?: string;
  status: 'active' | 'suspended' | 'pending';
  createdAt: string;
}

export interface Clinic {
  id: string;
  name: string;
  slug: string;
  address: string;
  phone: string;
  email: string;
  website?: string;
  plan: 'free' | 'growth' | 'enterprise';
  status: 'trial' | 'active' | 'suspended';
  createdAt: string;
}

export interface DoctorProfile {
  id: string;
  userId: string;
  clinicId: string;
  fullName: string; // denormalized for speed
  specialty: string;
  licenseNumber: string;
  consultationFee: number;
  rating?: number;
  availability: {
    days: string[]; // ['Monday', 'Tuesday', ...]
    hours: { start: string; end: string };
  };
  createdAt: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: string; // e.g., 'AUTH_SIGN_IN', 'PATIENT_CREATE'
  entity: string; // e.g., 'User', 'Patient', 'Appointment'
  entityId?: string;
  clinicId?: string | null; // Practice ID
  ipAddress: string;
  deviceInfo?: string; // Device Information
  details: string;
  createdAt: string;
}

export interface SystemNotification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  category: 'system' | 'appointment' | 'billing' | 'lab';
  read: boolean;
  createdAt: string;
}

export interface ToastMessage {
  id: string;
  message: string;
  description?: string;
  type: 'info' | 'success' | 'warning' | 'error';
  duration?: number; // ms
}

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  isConnected: boolean;
  useMock?: boolean;
}

export interface InvitedStaff {
  id: string;
  clinicId: string;
  email: string;
  name: string;
  role: UserRole;
  status: 'pending' | 'sent' | 'accepted';
  inviteLink: string;
  createdAt: string;
}

export interface ClinicSettings {
  id: string;
  clinicId: string;
  currency: string;
  timezone: string;
  taxNumber?: string;
  logoUrl?: string;
  smsEnabled: boolean;
  emailEnabled: boolean;
  whatsappEnabled: boolean;
  autoBackup: boolean;
  updatedAt: string;
  openingHours?: string;
  workingDays?: string[];
  appointmentDuration?: number; // Minutes
  reminderTiming?: string; // e.g., '2 hours before'
  language?: string;
  theme?: 'light' | 'dark' | 'system';
}

