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
