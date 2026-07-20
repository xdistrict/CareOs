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
