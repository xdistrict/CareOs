-- CareOS Initial Schema

CREATE TYPE user_role AS ENUM ('Admin', 'Clinic Owner', 'Doctor', 'Receptionist', 'Assistant', 'Lab Technician', 'Accountant');
CREATE TYPE entity_status AS ENUM ('active', 'suspended', 'pending', 'trial');

CREATE TABLE clinics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    address TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT NOT NULL,
    website TEXT,
    plan TEXT NOT NULL DEFAULT 'free',
    status entity_status NOT NULL DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    role user_role NOT NULL,
    clinic_id UUID REFERENCES clinics(id) ON DELETE SET NULL,
    avatar_url TEXT,
    phone TEXT,
    status entity_status NOT NULL DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE patients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    clinic_id UUID NOT NULL REFERENCES clinics(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    dob DATE NOT NULL,
    gender TEXT NOT NULL,
    blood_group TEXT NOT NULL,
    address TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Active',
    tags TEXT[],
    medical_info JSONB,
    emergency_contact JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE appointments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    clinic_id UUID NOT NULL REFERENCES clinics(id) ON DELETE CASCADE,
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    doctor_id UUID NOT NULL REFERENCES profiles(id),
    title TEXT NOT NULL,
    date DATE NOT NULL,
    time TEXT NOT NULL,
    duration INTEGER NOT NULL,
    type TEXT NOT NULL,
    status TEXT NOT NULL,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- RLS Policies
ALTER TABLE clinics ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Clinics are viewable by users in the clinic" ON clinics FOR SELECT USING (id = (SELECT clinic_id FROM profiles WHERE profiles.id = auth.uid()));
CREATE POLICY "Profiles are viewable by clinic members" ON profiles FOR SELECT USING (clinic_id = (SELECT clinic_id FROM profiles p WHERE p.id = auth.uid()));
CREATE POLICY "Patients are isolated by clinic" ON patients FOR ALL USING (clinic_id = (SELECT clinic_id FROM profiles WHERE profiles.id = auth.uid()));
CREATE POLICY "Appointments are isolated by clinic" ON appointments FOR ALL USING (clinic_id = (SELECT clinic_id FROM profiles WHERE profiles.id = auth.uid()));


CREATE TABLE diagnostic_tests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    clinic_id UUID REFERENCES clinics(id) ON DELETE CASCADE,
    code TEXT NOT NULL,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    department TEXT NOT NULL,
    type TEXT NOT NULL, -- 'Pathology' or 'Imaging'
    sample_type TEXT,
    price DECIMAL(10,2) NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,
    parameters JSONB, -- For pathology reference ranges
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE diagnostic_tests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Diagnostic tests are viewable by clinic users" 
ON diagnostic_tests FOR SELECT 
USING (clinic_id IN (
    SELECT clinic_id FROM profiles WHERE id = auth.uid()
));

CREATE POLICY "Diagnostic tests can be managed by clinic admins" 
ON diagnostic_tests FOR ALL 
USING (clinic_id IN (
    SELECT clinic_id FROM profiles WHERE id = auth.uid() AND role IN ('Admin', 'Clinic Owner')
));




CREATE TABLE doctors (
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

CREATE TABLE clinical_records (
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

CREATE TABLE prescriptions (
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

CREATE TABLE invoices (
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

CREATE TABLE payments (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references clinics(id) on delete cascade,
  invoice_id uuid not null references invoices(id) on delete cascade,
  amount numeric(10,2) not null check (amount > 0),
  payment_method text not null check (payment_method in ('cash', 'card', 'bank_transfer', 'insurance', 'digital_wallet')),
  transaction_reference text,
  payment_date timestamp with time zone default now() not null
);

CREATE TABLE insurance_claims (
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

CREATE TABLE laboratory (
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

CREATE TABLE inventory (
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

CREATE TABLE reports (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references clinics(id) on delete cascade,
  report_name text not null,
  report_type text not null check (report_type in ('financial', 'clinical', 'inventory', 'appointments')),
  parameters jsonb,
  generated_by uuid references profiles(id) on delete set null,
  file_url text,
  created_at timestamp with time zone default now() not null
);

CREATE TABLE notifications (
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

CREATE TABLE settings (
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

CREATE TABLE audit_logs (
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


-- Function and trigger to auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (new.id, new.email, new.raw_user_meta_data->>'fullName', COALESCE((new.raw_user_meta_data->>'role')::user_role, 'Clinic Owner'::user_role));
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
