/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { useToast } from '../contexts/ToastContext';
import {
  Table,
  Search,
  KeyRound,
  ShieldAlert,
  Copy,
  Download,
  CheckCircle2,
  Database,
  ArrowRightLeft,
  BookOpen
} from 'lucide-react';

interface SQLColumn {
  name: string;
  type: string;
  isPrimary: boolean;
  isForeign?: boolean;
  refTable?: string;
  refColumn?: string;
  isNullable: boolean;
  defaultValue?: string;
}

interface SQLTableSchema {
  name: string;
  description: string;
  columns: SQLColumn[];
  indexes: string[];
  rlsPolicies: string[];
  sqlCode: string;
}

export default function DatabaseSchemaView() {
  const { showToast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTable, setSelectedTable] = useState('patients');

  const schemaData: { [key: string]: SQLTableSchema } = {
    clinics: {
      name: 'clinics',
      description: 'Houses tenant-level medical clinics, subscription plan status, and contact details.',
      columns: [
        { name: 'id', type: 'uuid', isPrimary: true, isForeign: false, isNullable: false, defaultValue: 'gen_random_uuid()' },
        { name: 'name', type: 'text', isPrimary: false, isForeign: false, isNullable: false },
        { name: 'slug', type: 'text', isPrimary: false, isForeign: false, isNullable: false, defaultValue: 'UNIQUE' },
        { name: 'address', type: 'text', isPrimary: false, isForeign: false, isNullable: true },
        { name: 'phone', type: 'text', isPrimary: false, isForeign: false, isNullable: true },
        { name: 'email', type: 'text', isPrimary: false, isForeign: false, isNullable: true },
        { name: 'plan', type: 'text', isPrimary: false, isForeign: false, isNullable: false, defaultValue: "'free' CHECK" },
        { name: 'status', type: 'text', isPrimary: false, isForeign: false, isNullable: false, defaultValue: "'trial' CHECK" },
        { name: 'created_at', type: 'timestamp z', isPrimary: false, isForeign: false, isNullable: false, defaultValue: 'now()' },
        { name: 'updated_at', type: 'timestamp z', isPrimary: false, isForeign: false, isNullable: false, defaultValue: 'now()' }
      ],
      indexes: [
        'CREATE INDEX idx_clinics_slug ON clinics(slug)',
        'CREATE INDEX idx_clinics_status ON clinics(status)'
      ],
      rlsPolicies: [
        'CREATE POLICY select_policy ON clinics FOR SELECT USING (id IN (SELECT clinic_id FROM profiles WHERE id = auth.uid()))'
      ],
      sqlCode: `CREATE TABLE clinics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  address text,
  phone text,
  email text,
  plan text DEFAULT 'free' CHECK (plan IN ('free', 'growth', 'enterprise')),
  status text DEFAULT 'trial' CHECK (status IN ('trial', 'active', 'suspended')),
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);`
    },
    profiles: {
      name: 'profiles',
      description: 'Core clinical staff directory extending auth.users. Houses medical roles for security restrictions.',
      columns: [
        { name: 'id', type: 'uuid', isPrimary: true, isForeign: true, refTable: 'auth.users', refColumn: 'id', isNullable: false },
        { name: 'email', type: 'text', isPrimary: false, isForeign: false, isNullable: false, defaultValue: 'UNIQUE' },
        { name: 'full_name', type: 'text', isPrimary: false, isForeign: false, isNullable: false },
        { name: 'role', type: 'text', isPrimary: false, isForeign: false, isNullable: false, defaultValue: 'CHECK (super_admin, practice_owner, doctor, receptionist, assistant, lab_technician, accountant)' },
        { name: 'clinic_id', type: 'uuid', isPrimary: false, isForeign: true, refTable: 'clinics', refColumn: 'id', isNullable: true },
        { name: 'avatar_url', type: 'text', isPrimary: false, isForeign: false, isNullable: true },
        { name: 'phone', type: 'text', isPrimary: false, isForeign: false, isNullable: true },
        { name: 'status', type: 'text', isPrimary: false, isForeign: false, isNullable: false, defaultValue: "'active' CHECK" },
        { name: 'created_at', type: 'timestamp z', isPrimary: false, isForeign: false, isNullable: false, defaultValue: 'now()' }
      ],
      indexes: [
        'CREATE INDEX idx_profiles_clinic_id ON profiles(clinic_id)',
        'CREATE INDEX idx_profiles_role ON profiles(role)',
        'CREATE INDEX idx_profiles_status ON profiles(status)'
      ],
      rlsPolicies: [
        'CREATE POLICY select_policy ON profiles FOR SELECT USING (clinic_id = (SELECT clinic_id FROM profiles WHERE id = auth.uid()) OR role = \'super_admin\')',
        'CREATE POLICY update_policy ON profiles FOR UPDATE USING (id = auth.uid())'
      ],
      sqlCode: `CREATE TABLE profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  full_name text NOT NULL,
  role text NOT NULL CHECK (role IN ('super_admin', 'practice_owner', 'doctor', 'receptionist', 'assistant', 'lab_technician', 'accountant')),
  clinic_id uuid REFERENCES clinics(id) ON DELETE SET NULL,
  avatar_url text,
  phone text,
  status text DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'pending')),
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);`
    },
    doctors: {
      name: 'doctors',
      description: 'Extended profile details for physicians, including specialty, license IDs, and schedules.',
      columns: [
        { name: 'id', type: 'uuid', isPrimary: true, isForeign: false, isNullable: false, defaultValue: 'gen_random_uuid()' },
        { name: 'user_id', type: 'uuid', isPrimary: false, isForeign: true, refTable: 'profiles', refColumn: 'id', isNullable: false, defaultValue: 'UNIQUE' },
        { name: 'clinic_id', type: 'uuid', isPrimary: false, isForeign: true, refTable: 'clinics', refColumn: 'id', isNullable: false },
        { name: 'specialty', type: 'text', isPrimary: false, isForeign: false, isNullable: false },
        { name: 'license_number', type: 'text', isPrimary: false, isForeign: false, isNullable: false, defaultValue: 'UNIQUE' },
        { name: 'consultation_fee', type: 'numeric(10,2)', isPrimary: false, isForeign: false, isNullable: false, defaultValue: '0.00' },
        { name: 'availability', type: 'jsonb', isPrimary: false, isForeign: false, isNullable: true, defaultValue: "'days' & 'hours' JSON" }
      ],
      indexes: [
        'CREATE INDEX idx_doctors_clinic ON doctors(clinic_id)',
        'CREATE INDEX idx_doctors_specialty ON doctors(specialty)'
      ],
      rlsPolicies: [
        'CREATE POLICY doctor_policy ON doctors FOR ALL USING (clinic_id = (SELECT clinic_id FROM profiles WHERE id = auth.uid()))'
      ],
      sqlCode: `CREATE TABLE doctors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE UNIQUE,
  clinic_id uuid NOT NULL REFERENCES clinics(id) ON DELETE CASCADE,
  specialty text NOT NULL,
  license_number text UNIQUE NOT NULL,
  consultation_fee numeric(10,2) NOT NULL DEFAULT 0.00 CHECK (consultation_fee >= 0),
  availability jsonb DEFAULT '{"days": ["Monday", "Tuesday"], "hours": {"start": "09:00", "end": "17:00"}}'::jsonb
);`
    },
    patients: {
      name: 'patients',
      description: 'Houses patient demographics, medical allergies, emergency contacts, and background logs.',
      columns: [
        { name: 'id', type: 'uuid', isPrimary: true, isForeign: false, isNullable: false, defaultValue: 'gen_random_uuid()' },
        { name: 'clinic_id', type: 'uuid', isPrimary: false, isForeign: true, refTable: 'clinics', refColumn: 'id', isNullable: false },
        { name: 'full_name', type: 'text', isPrimary: false, isForeign: false, isNullable: false },
        { name: 'gender', type: 'text', isPrimary: false, isForeign: false, isNullable: true, defaultValue: "CHECK" },
        { name: 'date_of_birth', type: 'date', isPrimary: false, isForeign: false, isNullable: false },
        { name: 'phone', type: 'text', isPrimary: false, isForeign: false, isNullable: true },
        { name: 'email', type: 'text', isPrimary: false, isForeign: false, isNullable: true },
        { name: 'emergency_contact_phone', type: 'text', isPrimary: false, isForeign: false, isNullable: true },
        { name: 'allergies', type: 'text[]', isPrimary: false, isForeign: false, isNullable: true },
        { name: 'medical_history', type: 'text', isPrimary: false, isForeign: false, isNullable: true }
      ],
      indexes: [
        'CREATE INDEX idx_patients_clinic ON patients(clinic_id)',
        'CREATE INDEX idx_patients_full_name ON patients(full_name)',
        'CREATE INDEX idx_patients_phone ON patients(phone)'
      ],
      rlsPolicies: [
        'CREATE POLICY patient_all_policy ON patients FOR ALL USING (clinic_id = (SELECT clinic_id FROM profiles WHERE id = auth.uid()))'
      ],
      sqlCode: `CREATE TABLE patients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id uuid NOT NULL REFERENCES clinics(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  gender text CHECK (gender IN ('Male', 'Female', 'Other', 'Unknown')),
  date_of_birth date NOT NULL,
  phone text,
  email text,
  address text,
  emergency_contact_name text,
  emergency_contact_phone text,
  blood_group text,
  allergies text[],
  medical_history text
);`
    },
    appointments: {
      name: 'appointments',
      description: 'Enforces appointment bookings. Limits overlapping times via start & end check boundaries.',
      columns: [
        { name: 'id', type: 'uuid', isPrimary: true, isForeign: false, isNullable: false },
        { name: 'clinic_id', type: 'uuid', isPrimary: false, isForeign: true, refTable: 'clinics', isNullable: false },
        { name: 'patient_id', type: 'uuid', isPrimary: false, isForeign: true, refTable: 'patients', isNullable: false },
        { name: 'doctor_id', type: 'uuid', isPrimary: false, isForeign: true, refTable: 'doctors', isNullable: false },
        { name: 'appointment_date', type: 'date', isPrimary: false, isForeign: false, isNullable: false },
        { name: 'start_time', type: 'time', isPrimary: false, isForeign: false, isNullable: false },
        { name: 'end_time', type: 'time', isPrimary: false, isForeign: false, isNullable: false },
        { name: 'status', type: 'text', isPrimary: false, isForeign: false, isNullable: false, defaultValue: "'scheduled'" }
      ],
      indexes: [
        'CREATE INDEX idx_appointments_clinic ON appointments(clinic_id)',
        'CREATE INDEX idx_appointments_date_time ON appointments(appointment_date, start_time)',
        'CREATE INDEX idx_appointments_doctor ON appointments(doctor_id, appointment_date)'
      ],
      rlsPolicies: [
        'CREATE POLICY appointment_all_policy ON appointments FOR ALL USING (clinic_id = (SELECT clinic_id FROM users WHERE id = auth.uid()))'
      ],
      sqlCode: `CREATE TABLE appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id uuid NOT NULL REFERENCES clinics(id) ON DELETE CASCADE,
  patient_id uuid NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  doctor_id uuid NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
  appointment_date date NOT NULL,
  start_time time NOT NULL,
  end_time time NOT NULL,
  status text DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'canceled', 'no-show', 'in-progress')),
  reason_for_visit text,
  notes text,
  CONSTRAINT check_times CHECK (start_time < end_time)
);`
    },
    clinical_records: {
      name: 'clinical_records',
      description: 'SOAP notes, patient vitals, medical diagnosis logs, and treatments. Requires Doctor/Assistant authorization.',
      columns: [
        { name: 'id', type: 'uuid', isPrimary: true, isNullable: false },
        { name: 'clinic_id', type: 'uuid', isPrimary: false, isForeign: true, refTable: 'clinics', isNullable: false },
        { name: 'patient_id', type: 'uuid', isPrimary: false, isForeign: true, refTable: 'patients', isNullable: false },
        { name: 'doctor_id', type: 'uuid', isPrimary: false, isForeign: true, refTable: 'doctors', isNullable: false },
        { name: 'diagnosis', type: 'text', isPrimary: false, isNullable: false },
        { name: 'vitals', type: 'jsonb', isPrimary: false, isNullable: true, defaultValue: 'JSON: BP, Temp, Pulse' },
        { name: 'treatment_plan', type: 'text', isPrimary: false, isNullable: true }
      ],
      indexes: [
        'CREATE INDEX idx_records_clinic ON clinical_records(clinic_id)',
        'CREATE INDEX idx_records_patient ON clinical_records(patient_id)',
        'CREATE INDEX idx_records_doctor ON clinical_records(doctor_id)'
      ],
      rlsPolicies: [
        "CREATE POLICY records_doctor_policy ON clinical_records FOR ALL USING (clinic_id = (SELECT clinic_id FROM users WHERE id = auth.uid()) AND (SELECT role FROM users WHERE id = auth.uid()) IN ('Doctor', 'Assistant', 'Clinic Owner'))"
      ],
      sqlCode: `CREATE TABLE clinical_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id uuid NOT NULL REFERENCES clinics(id) ON DELETE CASCADE,
  patient_id uuid NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  doctor_id uuid NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
  appointment_id uuid REFERENCES appointments(id) ON DELETE SET NULL,
  symptoms text,
  diagnosis text NOT NULL,
  vitals jsonb, -- {bp: "120/80", temp: "98.6", pulse: 72}
  treatment_plan text,
  notes text,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);`
    },
    prescriptions: {
      name: 'prescriptions',
      description: 'Prescription logs mapping to clinical consultations. Holds medication dosages, schedules, and active statuses.',
      columns: [
        { name: 'id', type: 'uuid', isPrimary: true, isNullable: false },
        { name: 'clinic_id', type: 'uuid', isPrimary: false, isForeign: true, refTable: 'clinics', isNullable: false },
        { name: 'patient_id', type: 'uuid', isPrimary: false, isForeign: true, refTable: 'patients', isNullable: false },
        { name: 'doctor_id', type: 'uuid', isPrimary: false, isForeign: true, refTable: 'doctors', isNullable: false },
        { name: 'record_id', type: 'uuid', isPrimary: false, isForeign: true, refTable: 'clinical_records', isNullable: true },
        { name: 'medications', type: 'jsonb', isPrimary: false, isNullable: false, defaultValue: 'Array of Med JSONs' },
        { name: 'instructions', type: 'text', isPrimary: false, isNullable: true },
        { name: 'status', type: 'text', isPrimary: false, isNullable: false, defaultValue: "'active' CHECK" }
      ],
      indexes: [
        'CREATE INDEX idx_prescriptions_clinic ON prescriptions(clinic_id)',
        'CREATE INDEX idx_prescriptions_patient ON prescriptions(patient_id)'
      ],
      rlsPolicies: [
        'CREATE POLICY prescriptions_policy ON prescriptions FOR ALL USING (clinic_id = (SELECT clinic_id FROM users WHERE id = auth.uid()))'
      ],
      sqlCode: `CREATE TABLE prescriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id uuid NOT NULL REFERENCES clinics(id) ON DELETE CASCADE,
  patient_id uuid NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  doctor_id uuid NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
  record_id uuid REFERENCES clinical_records(id) ON DELETE SET NULL,
  medications jsonb NOT NULL, -- [{name: "Amoxicillin", dosage: "500mg"}]
  instructions text,
  status text DEFAULT 'active' CHECK (status IN ('active', 'filled', 'expired', 'canceled')),
  created_at timestamp with time zone DEFAULT now() NOT NULL
);`
    },
    invoices: {
      name: 'invoices',
      description: 'Enforces strict billing logs. Captures invoice balances, VAT/Tax structures, discounts, and payment terms.',
      columns: [
        { name: 'id', type: 'uuid', isPrimary: true, isNullable: false },
        { name: 'clinic_id', type: 'uuid', isPrimary: false, isForeign: true, refTable: 'clinics', isNullable: false },
        { name: 'patient_id', type: 'uuid', isPrimary: false, isForeign: true, refTable: 'patients', isNullable: false },
        { name: 'invoice_number', type: 'text', isPrimary: false, isNullable: false, defaultValue: 'UNIQUE' },
        { name: 'total_amount', type: 'numeric(10,2)', isPrimary: false, isNullable: false, defaultValue: '0.00' },
        { name: 'status', type: 'text', isPrimary: false, isNullable: false, defaultValue: "'unpaid' CHECK" },
        { name: 'due_date', type: 'date', isPrimary: false, isNullable: false }
      ],
      indexes: [
        'CREATE INDEX idx_invoices_clinic ON invoices(clinic_id)',
        'CREATE INDEX idx_invoices_patient ON invoices(patient_id)',
        'CREATE INDEX idx_invoices_status ON invoices(status)'
      ],
      rlsPolicies: [
        "CREATE POLICY invoice_policy ON invoices FOR ALL USING (clinic_id = (SELECT clinic_id FROM users WHERE id = auth.uid()) AND (select role from users where id = auth.uid()) in ('Clinic Owner', 'Accountant', 'Receptionist'))"
      ],
      sqlCode: `CREATE TABLE invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id uuid NOT NULL REFERENCES clinics(id) ON DELETE CASCADE,
  patient_id uuid NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  appointment_id uuid REFERENCES appointments(id) ON DELETE SET NULL,
  invoice_number text UNIQUE NOT NULL,
  total_amount numeric(10,2) NOT NULL DEFAULT 0.00 CHECK (total_amount >= 0),
  tax_amount numeric(10,2) NOT NULL DEFAULT 0.00 CHECK (tax_amount >= 0),
  discount_amount numeric(10,2) NOT NULL DEFAULT 0.00 CHECK (discount_amount >= 0),
  due_date date NOT NULL,
  status text DEFAULT 'unpaid' CHECK (status IN ('unpaid', 'partially_paid', 'paid', 'voided', 'overdue')),
  created_at timestamp with time zone DEFAULT now() NOT NULL
);`
    }
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    showToast('Code copied!', 'success', 'PostgreSQL table definition copied to clipboard.');
  };

  // Triggers mock download of the SQL file we have already created in the workspace!
  const handleDownloadFullSchema = () => {
    showToast('Preparing SQL Download', 'info', 'Assembling full relational postgres tables...');
    
    // Create an anchor link to download
    setTimeout(() => {
      const element = document.createElement('a');
      const file = new Blob([
        `-- ==========================================
-- CareOS Full Database Schema Setup
-- Generated for PostgreSQL/Supabase
-- ==========================================\n\n` + 
        Object.keys(schemaData).map(k => `-- --- Table: ${k} ---\n` + schemaData[k].sqlCode + '\n').join('\n')
      ], { type: 'text/plain' });
      
      element.href = URL.createObjectURL(file);
      element.download = "careos_supabase_schema.sql";
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
      showToast('Schema Downloaded!', 'success', 'Saved as careos_supabase_schema.sql successfully.');
    }, 800);
  };

  const activeTableData = schemaData[selectedTable] || schemaData.patients;

  // Filter keys
  const filteredTableKeys = Object.keys(schemaData).filter((k) =>
    String(k || '').toLowerCase().includes(String(searchQuery || '').toLowerCase()) ||
    String(schemaData[k].description || '').toLowerCase().includes(String(searchQuery || '').toLowerCase())
  );

  return (
    <div className="flex flex-col gap-6 animate-fade-in font-sans">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-150 dark:border-slate-800 pb-5">
        <div>
          <h1 className="font-display text-2xl font-display font-bold tracking-tight text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <Database className="h-6 w-6 text-brand-600" />
            <span>SQL Database Explorer</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Analyze, test, and deploy relational structures built for clinical governance. Enforces HIPAA security and Supabase RLS.
          </p>
        </div>
        <button
          onClick={handleDownloadFullSchema}
          className="flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white px-5 py-2.5.5 rounded-xl font-semibold text-xs shadow-sm shadow-brand-500/15 cursor-pointer"
        >
          <Download className="h-4 w-4" />
          <span>Save Complete SQL Script</span>
        </button>
      </div>

      {/* Workspace Split */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        
        {/* Table Selector column */}
        <div className="flex flex-col gap-4">
          <div className="relative">
            <Search className="absolute left-3 h-4 w-4 text-slate-400 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search table entities..."
              className="w-full pl-9 pr-3 py-2 premium-card text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
          </div>

          <div className="premium-card p-1.5 flex flex-col gap-0.5 max-h-[400px] overflow-y-auto">
            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2 py-1 mb-1 font-mono">
              Schema Directory
            </span>
            {filteredTableKeys.map((k) => (
              <button
                key={k}
                onClick={() => setSelectedTable(k)}
                className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs text-left transition-colors cursor-pointer ${
                  selectedTable === k
                    ? 'bg-brand-50 dark:bg-brand-950/40 text-brand-700 dark:text-brand-300 font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                <div className="truncate">
                  <span>{k}</span>
                  <span className="block text-[9px] text-slate-400 font-normal truncate mt-0.5">
                    {schemaData[k].description}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Column schema & SQL definition area */}
        <div className="lg:col-span-3 flex flex-col gap-6">
          
          {/* Selected Table details */}
          <div className="premium-card p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <span className="text-[10px] font-bold text-brand-600 dark:text-brand-400 uppercase tracking-widest font-mono">
                  PostgreSQL Table
                </span>
                <h2 className="text-lg font-display font-semibold tracking-tight text-slate-900 dark:text-white font-display mt-0.5">
                  dbo.{activeTableData.name}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {activeTableData.description}
                </p>
              </div>
              <button
                onClick={() => handleCopyCode(activeTableData.sqlCode)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold rounded-lg text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>Copy SQL DDL</span>
              </button>
            </div>

            {/* Column metadata table */}
            <div className="mt-6 overflow-x-auto">
              <table className="modern-table">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 font-semibold uppercase tracking-wider pb-2">
                    <th>Column Name</th>
                    <th>Datatype</th>
                    <th>PK</th>
                    <th>Nullable</th>
                    <th>Constraints & Default</th>
                  </tr>
                </thead>
                <tbody>
                  {activeTableData.columns.map((col, index) => (
                    <tr key={index} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/25">
                      <td className="py-3 font-semibold font-mono text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                        {col.name}
                        {col.isPrimary && <span title="Primary Key"><KeyRound className="h-3.5 w-3.5 text-warning-500" /></span>}
                        {col.isForeign && <span title={`Foreign Key: ${col.refTable}.${col.refColumn}`}><ArrowRightLeft className="h-3 w-3 text-brand-500" /></span>}
                      </td>
                      <td className="py-3 font-mono text-slate-500 dark:text-slate-400">{col.type}</td>
                      <td className="py-3 text-center">
                        {col.isPrimary && <CheckCircle2 className="h-4.5 w-4.5 text-success-500 mx-auto" />}
                      </td>
                      <td className="py-3 text-center">
                        {col.isNullable ? (
                          <span className="text-[10px] text-slate-400 font-mono">NULL</span>
                        ) : (
                          <span className="text-[10px] text-success-600 dark:text-success-400 font-bold font-mono">NOT NULL</span>
                        )}
                      </td>
                      <td className="py-3 font-mono text-slate-400 dark:text-slate-500 text-[11px]">
                        {col.isForeign ? (
                          <span className="text-brand-500 dark:text-brand-400 font-sans">
                            REFERENCES {col.refTable}({col.refColumn})
                          </span>
                        ) : col.defaultValue ? (
                          `DEFAULT ${col.defaultValue}`
                        ) : (
                          '-'
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Index & RLS Policies details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* RLS Security block */}
            <div className="premium-card p-6 shadow-sm flex flex-col">
              <div className="flex items-center gap-2 mb-3">
                <ShieldAlert className="h-4.5 w-4.5 text-success-500" />
                <h3 className="text-xs font-semibold text-slate-900 tracking-tight dark:text-white uppercase tracking-wider font-sans">
                  Supabase RLS Policies
                </h3>
              </div>
              <p className="text-[10px] text-slate-400 leading-4 mb-4">
                Enforces row-level isolation so clinics do not spill patient diagnostics.
              </p>

              <div className="flex-grow flex flex-col gap-2.5">
                {activeTableData.rlsPolicies.map((policy, i) => (
                  <div key={i} className="bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 p-3 rounded-xl">
                    <code className="text-[10px] leading-4 font-mono text-slate-600 dark:text-slate-400 break-words block">
                      {policy}
                    </code>
                  </div>
                ))}
              </div>
            </div>

            {/* Performance Indexes block */}
            <div className="premium-card p-6 shadow-sm flex flex-col">
              <div className="flex items-center gap-2 mb-3">
                <Database className="h-4.5 w-4.5 text-brand-500" />
                <h3 className="text-xs font-semibold text-slate-900 tracking-tight dark:text-white uppercase tracking-wider font-sans">
                  Query Performance Indexes
                </h3>
              </div>
              <p className="text-[10px] text-slate-400 leading-4 mb-4">
                Pre-defined index vectors designed to prevent slow search times on millions of logs.
              </p>

              <div className="flex-grow flex flex-col gap-2.5">
                {activeTableData.indexes.map((idx, i) => (
                  <div key={i} className="bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 p-3 rounded-xl">
                    <code className="text-[10px] leading-4 font-mono text-slate-600 dark:text-slate-400 break-words block">
                      {idx}
                    </code>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
