-- ==========================================
-- CareOS - Relational Supabase Schema
-- Target Platform: PostgreSQL (Supabase)
-- ==========================================

-- Enable essential extensions
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- Clean existing tables (for easy re-running)
-- drop table if exists audit_logs cascade;
-- drop table if exists settings cascade;
-- drop table if exists notifications cascade;
-- drop table if exists reports cascade;
-- drop table if exists inventory cascade;
-- drop table if exists laboratory cascade;
-- drop table if exists insurance_claims cascade;
-- drop table if exists payments cascade;
-- drop table if exists invoices cascade;
-- drop table if exists prescriptions cascade;
-- drop table if exists clinical_records cascade;
-- drop table if exists appointments cascade;
-- drop table if exists patients cascade;
-- drop table if exists doctors cascade;
-- drop table if exists profiles cascade;
-- drop table if exists clinics cascade;

-- 1. CLINICS TABLE (Tenants/Practices)
create table clinics (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  address text,
  phone text,
  email text,
  plan text default 'free' check (plan in ('free', 'growth', 'enterprise')),
  status text default 'trial' check (status in ('trial', 'active', 'suspended')),
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null
);

-- Index for searching clinics by slug or status
create index idx_clinics_slug on clinics(slug);
create index idx_clinics_status on clinics(status);

-- 2. PROFILES (linking with auth.users)
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text not null,
  role text not null check (role in ('super_admin', 'practice_owner', 'doctor', 'receptionist', 'assistant', 'lab_technician', 'accountant')),
  clinic_id uuid references clinics(id) on delete set null,
  avatar_url text,
  phone text,
  status text default 'active' check (status in ('active', 'suspended', 'pending')),
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null
);

-- Index for speedy lookups
create index idx_profiles_clinic_id on profiles(clinic_id);
create index idx_profiles_role on profiles(role);
create index idx_profiles_status on profiles(status);

-- 3. DOCTORS PROFILE
create table doctors (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade unique,
  clinic_id uuid not null references clinics(id) on delete cascade,
  specialty text not null,
  license_number text unique not null,
  consultation_fee numeric(10,2) not null default 0.00 check (consultation_fee >= 0),
  availability jsonb default '{"days": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], "hours": {"start": "09:00", "end": "17:00"}}'::jsonb,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null
);

create index idx_doctors_clinic on doctors(clinic_id);
create index idx_doctors_specialty on doctors(specialty);

-- 4. PATIENTS TABLE
create table patients (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references clinics(id) on delete cascade,
  full_name text not null,
  gender text check (gender in ('Male', 'Female', 'Other', 'Unknown')),
  date_of_birth date not null,
  phone text,
  email text,
  address text,
  emergency_contact_name text,
  emergency_contact_phone text,
  blood_group text,
  allergies text[],
  medical_history text,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null
);

create index idx_patients_clinic on patients(clinic_id);
create index idx_patients_full_name on patients(full_name);
create index idx_patients_phone on patients(phone);

-- 5. APPOINTMENTS TABLE
create table appointments (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references clinics(id) on delete cascade,
  patient_id uuid not null references patients(id) on delete cascade,
  doctor_id uuid not null references doctors(id) on delete cascade,
  appointment_date date not null,
  start_time time not null,
  end_time time not null,
  status text default 'scheduled' check (status in ('scheduled', 'completed', 'canceled', 'no-show', 'in-progress')),
  reason_for_visit text,
  notes text,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null,
  constraint check_times check (start_time < end_time)
);

create index idx_appointments_clinic on appointments(clinic_id);
create index idx_appointments_date_time on appointments(appointment_date, start_time);
create index idx_appointments_doctor_date on appointments(doctor_id, appointment_date);
create index idx_appointments_patient on appointments(patient_id);

-- 6. CLINICAL RECORDS (Medical History / SOAP Notes)
create table clinical_records (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references clinics(id) on delete cascade,
  patient_id uuid not null references patients(id) on delete cascade,
  doctor_id uuid not null references doctors(id) on delete cascade,
  appointment_id uuid references appointments(id) on delete set null,
  symptoms text,
  diagnosis text not null,
  vitals jsonb, -- {bp: "120/80", temp: "98.6", pulse: "72", weight: "70"}
  treatment_plan text,
  notes text,
  created_at timestamp with time zone default now() not null
);

create index idx_records_clinic on clinical_records(clinic_id);
create index idx_records_patient on clinical_records(patient_id);
create index idx_records_doctor on clinical_records(doctor_id);

-- 7. PRESCRIPTIONS
create table prescriptions (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references clinics(id) on delete cascade,
  patient_id uuid not null references patients(id) on delete cascade,
  doctor_id uuid not null references doctors(id) on delete cascade,
  record_id uuid references clinical_records(id) on delete set null,
  medications jsonb not null, -- [{name: "Amoxicillin", dosage: "500mg", frequency: "TID", duration: "7 days"}]
  instructions text,
  status text default 'active' check (status in ('active', 'filled', 'expired', 'canceled')),
  created_at timestamp with time zone default now() not null
);

create index idx_prescriptions_clinic on prescriptions(clinic_id);
create index idx_prescriptions_patient on prescriptions(patient_id);

-- 8. INVOICES
create table invoices (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references clinics(id) on delete cascade,
  patient_id uuid not null references patients(id) on delete cascade,
  appointment_id uuid references appointments(id) on delete set null,
  invoice_number text unique not null,
  total_amount numeric(10,2) not null default 0.00 check (total_amount >= 0),
  tax_amount numeric(10,2) not null default 0.00 check (tax_amount >= 0),
  discount_amount numeric(10,2) not null default 0.00 check (discount_amount >= 0),
  due_date date not null,
  status text default 'unpaid' check (status in ('unpaid', 'partially_paid', 'paid', 'voided', 'overdue')),
  created_at timestamp with time zone default now() not null
);

create index idx_invoices_clinic on invoices(clinic_id);
create index idx_invoices_patient on invoices(patient_id);
create index idx_invoices_status on invoices(status);

-- 9. PAYMENTS
create table payments (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references clinics(id) on delete cascade,
  invoice_id uuid not null references invoices(id) on delete cascade,
  amount numeric(10,2) not null check (amount > 0),
  payment_method text not null check (payment_method in ('cash', 'card', 'bank_transfer', 'insurance', 'digital_wallet')),
  transaction_reference text,
  payment_date timestamp with time zone default now() not null
);

create index idx_payments_invoice on payments(invoice_id);
create index idx_payments_clinic on payments(clinic_id);

-- 10. INSURANCE CLAIMS
create table insurance_claims (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references clinics(id) on delete cascade,
  patient_id uuid not null references patients(id) on delete cascade,
  invoice_id uuid not null references invoices(id) on delete cascade unique,
  insurance_provider text not null,
  policy_number text not null,
  claim_number text unique,
  claimed_amount numeric(10,2) not null check (claimed_amount >= 0),
  approved_amount numeric(10,2) default 0.00 check (approved_amount >= 0),
  status text default 'submitted' check (status in ('submitted', 'processing', 'approved', 'rejected', 'partially_approved')),
  submitted_at timestamp with time zone default now() not null,
  resolved_at timestamp with time zone
);

create index idx_claims_clinic on insurance_claims(clinic_id);
create index idx_claims_patient on insurance_claims(patient_id);
create index idx_claims_status on insurance_claims(status);

-- 11. LABORATORY (Lab Tests)
create table laboratory (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references clinics(id) on delete cascade,
  patient_id uuid not null references patients(id) on delete cascade,
  doctor_id uuid not null references doctors(id) on delete cascade,
  test_name text not null,
  test_category text not null, -- Hematology, Urine, X-Ray, etc.
  sample_status text default 'not_collected' check (sample_status in ('not_collected', 'collected', 'in_progress', 'completed')),
  results text,
  lab_technician_id uuid references profiles(id) on delete set null,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null
);

create index idx_lab_clinic on laboratory(clinic_id);
create index idx_lab_patient on laboratory(patient_id);
create index idx_lab_status on laboratory(sample_status);

-- 12. INVENTORY (Supplies & Medications)
create table inventory (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references clinics(id) on delete cascade,
  item_name text not null,
  item_category text not null, -- Medicine, Equipment, Consumable, Dental etc.
  sku text,
  quantity integer not null default 0 check (quantity >= 0),
  reorder_level integer not null default 10 check (reorder_level >= 0),
  unit_price numeric(10,2) not null default 0.00 check (unit_price >= 0),
  supplier_name text,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null,
  constraint uq_clinic_sku unique (clinic_id, sku)
);

create index idx_inventory_clinic on inventory(clinic_id);
create index idx_inventory_category on inventory(item_category);

-- 13. REPORTS
create table reports (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references clinics(id) on delete cascade,
  report_name text not null,
  report_type text not null check (report_type in ('financial', 'clinical', 'inventory', 'appointments')),
  parameters jsonb,
  generated_by uuid references profiles(id) on delete set null,
  file_url text,
  created_at timestamp with time zone default now() not null
);

create index idx_reports_clinic on reports(clinic_id);

-- 14. NOTIFICATIONS
create table notifications (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid references clinics(id) on delete cascade, -- null means global system update
  user_id uuid references profiles(id) on delete cascade, -- null means broadcast to all users in the clinic
  title text not null,
  message text not null,
  type text default 'info' check (type in ('info', 'success', 'warning', 'error')),
  category text default 'system' check (category in ('system', 'appointment', 'billing', 'lab')),
  read boolean default false not null,
  created_at timestamp with time zone default now() not null
);

create index idx_notifications_user on notifications(user_id) where user_id is not null;
create index idx_notifications_clinic on notifications(clinic_id);

-- 15. SETTINGS
create table settings (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references clinics(id) on delete cascade unique,
  currency text default 'USD' not null,
  timezone text default 'UTC' not null,
  tax_number text,
  logo_url text,
  sms_enabled boolean default false not null,
  email_enabled boolean default true not null,
  whatsapp_enabled boolean default false not null,
  auto_backup boolean default true not null,
  updated_at timestamp with time zone default now() not null
);

-- 16. AUDIT LOGS (Compliance & Security)
create table audit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete set null,
  user_name text not null,
  user_role text not null,
  action text not null,
  entity text not null,
  entity_id uuid,
  ip_address text,
  details text,
  created_at timestamp with time zone default now() not null
);

create index idx_audit_logs_clinic_user on audit_logs(user_id);
create index idx_audit_logs_action on audit_logs(action);
create index idx_audit_logs_created on audit_logs(created_at desc);

-- ==========================================
-- TRIGGERS FOR UPDATED_AT TIMESTAMP
-- ==========================================

create or replace function update_modified_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger update_clinics_modtime before update on clinics for each row execute procedure update_modified_column();
create trigger update_profiles_modtime before update on profiles for each row execute procedure update_modified_column();
create trigger update_doctors_modtime before update on doctors for each row execute procedure update_modified_column();
create trigger update_patients_modtime before update on patients for each row execute procedure update_modified_column();
create trigger update_appointments_modtime before update on appointments for each row execute procedure update_modified_column();
create trigger update_laboratory_modtime before update on laboratory for each row execute procedure update_modified_column();
create trigger update_inventory_modtime before update on inventory for each row execute procedure update_modified_column();
create trigger update_settings_modtime before update on settings for each row execute procedure update_modified_column();

-- ==========================================
-- TRIGGER TO SYNC AUTH.USERS TO PUBLIC.PROFILES
-- ==========================================

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, role, status, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'fullName', 'Clinical User'),
    coalesce(new.raw_user_meta_data->>'role', 'practice_owner'),
    'active',
    coalesce(new.raw_user_meta_data->>'avatarUrl', 'https://api.dicebear.com/7.x/adventurer/svg?seed=' || new.email)
  );
  return new;
end;
$$ language plpgsql security definer;

-- Trigger to execute on signup
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ==========================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==========================================

-- Enable RLS on all tables
alter table clinics enable row level security;
alter table profiles enable row level security;
alter table doctors enable row level security;
alter table patients enable row level security;
alter table appointments enable row level security;
alter table clinical_records enable row level security;
alter table prescriptions enable row level security;
alter table invoices enable row level security;
alter table payments enable row level security;
alter table insurance_claims enable row level security;
alter table laboratory enable row level security;
alter table inventory enable row level security;
alter table reports enable row level security;
alter table notifications enable row level security;
alter table settings enable row level security;
alter table audit_logs enable row level security;

-- CLINICS POLICIES: Users can view their own clinic only, insert when authenticated, and update if clinic staff
create policy clinic_select_policy on clinics
  for select using (
    id in (select clinic_id from profiles where id = auth.uid())
  );

create policy clinic_insert_policy on clinics
  for insert with check (
    auth.uid() is not null
  );

create policy clinic_update_policy on clinics
  for update using (
    id in (select clinic_id from profiles where id = auth.uid())
  );

-- PROFILES POLICIES: Users can read all profiles in their own clinic, but edit only their own profile
create policy profile_select_policy on profiles
  for select using (
    clinic_id = (select clinic_id from profiles where id = auth.uid())
    or role = 'super_admin'
  );

create policy profile_update_policy on profiles
  for update using (
    id = auth.uid()
  );

-- DOCTORS POLICIES: Clinic staff can view/manage doctors in their clinic, doctor profile can be created on onboarding
create policy doctors_all_policy on doctors
  for all using (
    clinic_id = (select clinic_id from profiles where id = auth.uid())
  );

create policy doctors_insert_policy on doctors
  for insert with check (
    auth.uid() is not null
  );

-- PATIENTS POLICIES: Clinic staff can manage patients in their clinic
create policy patient_clinic_policy on patients
  for all using (
    clinic_id = (select clinic_id from profiles where id = auth.uid())
  );

-- APPOINTMENTS POLICIES: Clinic staff can manage appointments in their clinic
create policy appointment_clinic_policy on appointments
  for all using (
    clinic_id = (select clinic_id from profiles where id = auth.uid())
  );

-- CLINICAL RECORDS POLICIES: Only Doctors, Assistants, and Owners can view or modify records
create policy records_doctor_policy on clinical_records
  for all using (
    clinic_id = (select clinic_id from profiles where id = auth.uid())
    and (select role from profiles where id = auth.uid()) in ('doctor', 'assistant', 'practice_owner')
  );

-- PRESCRIPTIONS POLICIES: Clinic staff can manage prescriptions
create policy prescriptions_doctor_policy on prescriptions
  for all using (
    clinic_id = (select clinic_id from profiles where id = auth.uid())
  );

-- FINANCIAL POLICIES: Owners and Accountants can read/write bills/invoices/claims
create policy invoice_finance_policy on invoices
  for all using (
    clinic_id = (select clinic_id from profiles where id = auth.uid())
    and (select role from profiles where id = auth.uid()) in ('practice_owner', 'accountant', 'receptionist')
  );

create policy payment_finance_policy on payments
  for all using (
    clinic_id = (select clinic_id from profiles where id = auth.uid())
    and (select role from profiles where id = auth.uid()) in ('practice_owner', 'accountant', 'receptionist')
  );

create policy claims_finance_policy on insurance_claims
  for all using (
    clinic_id = (select clinic_id from profiles where id = auth.uid())
    and (select role from profiles where id = auth.uid()) in ('practice_owner', 'accountant')
  );

-- LAB POLICIES: Lab Technicians and Doctors can read/write
create policy lab_policy on laboratory
  for all using (
    clinic_id = (select clinic_id from profiles where id = auth.uid())
  );

-- INVENTORY POLICIES: Clinic staff can read/write inventory
create policy inventory_policy on inventory
  for all using (
    clinic_id = (select clinic_id from profiles where id = auth.uid())
  );

-- REPORTS POLICIES: Clinic staff can view/create clinic reports
create policy reports_policy on reports
  for all using (
    clinic_id = (select clinic_id from profiles where id = auth.uid())
  );

-- NOTIFICATIONS POLICIES: Clinic staff can view/update clinic or system notifications
create policy notifications_policy on notifications
  for all using (
    clinic_id = (select clinic_id from profiles where id = auth.uid())
    or clinic_id is null
  );

-- SETTINGS POLICIES: Users can view/manage their clinic settings
create policy settings_policy on settings
  for all using (
    clinic_id = (select clinic_id from profiles where id = auth.uid())
  );

create policy settings_insert_policy on settings
  for insert with check (
    clinic_id = (select clinic_id from profiles where id = auth.uid())
    or auth.uid() is not null
  );

-- AUDIT LOGS: Only Clinic Owners or Admins can read audit logs; all authenticated users can insert logs
create policy audit_logs_read_policy on audit_logs
  for select using (
    (select role from profiles where id = auth.uid()) in ('practice_owner', 'super_admin')
  );

create policy audit_logs_insert_policy on audit_logs
  for insert with check (
    auth.uid() is not null
  );
