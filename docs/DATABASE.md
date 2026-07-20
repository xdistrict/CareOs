# CareOS - Relational Database Documentation

This document specifies the technical relational database design of CareOS. The schema is optimized for **PostgreSQL** (specifically tailored for deployment inside **Supabase**) to provide sub-millisecond query performance, strict multi-tenant data isolation, and comprehensive HIPAA compliance audit logging.

---

## 🏛️ Database Architecture Overview

CareOS employs a **Multi-Tenant Single-Database** architecture. 
* All records reside in a shared schema to reduce connection overhead and maintenance costs.
* Data separation is strictly enforced at the database level using PostgreSQL **Row-Level Security (RLS)**.
* Every business table contains a `clinic_id` foreign key. The database automatically intercepts read/write queries and scopes them to the clinic ID associated with the currently authenticated user session (`auth.uid()`).

---

## 📊 Entity Relationship Diagram (Conceptual Map)

```
 [clinics] ── (1:N) ── [users] ── (1:1) ── [doctors]
    │                     │                     │
    ├── (1:N) ── [patients]                     │
    │               │                           │
    │               ├── (1:N) ── [appointments] ◄─── (1:N) ───┘
    │               │                   ▲
    │               ├── (1:N) ── [clinical_records] ◄─ (1:N) ─┘
    │               │                   ▲
    │               ├── (1:N) ── [prescriptions]
    │               │
    │               ├── (1:N) ── [invoices] ◄─── (0:1) ── [appointments]
    │               │               │
    │               │               ├── (1:N) ── [payments]
    │               │               └── (1:1) ── [insurance_claims]
    │               │
    │               ├── (1:N) ── [laboratory]
    │               └── (1:N) ── [notifications]
    │
    ├── (1:N) ── [inventory]
    ├── (1:1) ── [settings]
    └── (1:N) ── [reports]
```

---

## 📋 Comprehensive Table Directory

### 1. `clinics`
The parent tenant catalog. Contains registration metadata, active service tier plans, and billing status.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique identifier of the clinic tenant. |
| `name` | `text` | `NOT NULL` | Registered trade/legal name of the clinic. |
| `slug` | `text` | `UNIQUE`, `NOT NULL` | URL-safe name slug for clinic portal routing. |
| `address` | `text` | - | Physical operational address. |
| `phone` | `text` | - | Primary telephone contact. |
| `email` | `text` | - | Administrative email address. |
| `plan` | `text` | `CHECK (plan IN ('free', 'growth', 'enterprise'))`, `DEFAULT 'free'` | Billing tier subscription plan. |
| `status` | `text` | `CHECK (status IN ('trial', 'active', 'suspended'))`, `DEFAULT 'trial'` | Operational state of the tenant. |
| `created_at`| `timestamp` | `DEFAULT now()`, `NOT NULL` | Audit timestamp of clinic creation. |
| `updated_at`| `timestamp` | `DEFAULT now()`, `NOT NULL` | Audit timestamp of last update. |

**Indexes**:
* `idx_clinics_slug` (B-tree) on `slug` - Fast URL matching.
* `idx_clinics_status` (B-tree) on `status` - Admin dashboard filtering.

---

### 2. `users`
Profiles and RBAC roles associated with clinic staff. This table extends Supabase's internal metadata by linking with `auth.users`.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | `PRIMARY KEY`, `REFERENCES auth.users(id) ON DELETE CASCADE` | Matches the core Supabase Authentication ID. |
| `email` | `text` | `UNIQUE`, `NOT NULL` | Staff member's primary login email. |
| `full_name` | `text` | `NOT NULL` | Full printable name. |
| `role` | `text` | `NOT NULL`, `CHECK (role IN ('Admin', 'Clinic Owner', 'Doctor', 'Receptionist', 'Assistant', 'Lab Technician', 'Accountant'))` | Role-Based Access Control identifier. |
| `clinic_id` | `uuid` | `REFERENCES clinics(id) ON DELETE SET NULL` | Links the user to a clinic tenant. |
| `avatar_url`| `text` | - | Public URL for profile picture. |
| `phone` | `text` | - | Contact number. |
| `status` | `text` | `DEFAULT 'active'`, `CHECK (status IN ('active', 'suspended', 'pending'))` | Account lifecycle state. |
| `created_at`| `timestamp` | `DEFAULT now()`, `NOT NULL` | Creation timestamp. |
| `updated_at`| `timestamp` | `DEFAULT now()`, `NOT NULL` | Last modified timestamp. |

**Indexes**:
* `idx_users_clinic_id` (B-tree) on `clinic_id` - Multi-tenant scoping helper.
* `idx_users_role` (B-tree) on `role` - Permission check indexing.
* `idx_users_status` (B-tree) on `status` - Active staff lookup optimization.

---

### 3. `doctors`
Supplementary configuration data block extending `users` specifically for practitioners.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique primary doctor key. |
| `user_id` | `uuid` | `UNIQUE`, `NOT NULL`, `REFERENCES users(id) ON DELETE CASCADE` | References user's core staff record. |
| `clinic_id` | `uuid` | `NOT NULL`, `REFERENCES clinics(id) ON DELETE CASCADE` | Associated tenant. |
| `specialty` | `text` | `NOT NULL` | Area of medicine (e.g., GP, Dental, Physio). |
| `license_number`| `text` | `UNIQUE`, `NOT NULL` | State/National medical license registry number. |
| `consultation_fee`| `numeric(10,2)`| `NOT NULL`, `DEFAULT 0.00`, `CHECK (fee >= 0)` | Base fee for standard consultations. |
| `availability`| `jsonb` | `DEFAULT '{"days": [...], "hours": {...}}'::jsonb` | Active clinic roster schedule. |
| `created_at`| `timestamp` | `DEFAULT now()`, `NOT NULL` | Creation timestamp. |
| `updated_at`| `timestamp` | `DEFAULT now()`, `NOT NULL` | Last modified timestamp. |

**Indexes**:
* `idx_doctors_clinic` (B-tree) on `clinic_id` - Clinic search optimization.
* `idx_doctors_specialty` (B-tree) on `specialty` - Match making routing.

---

### 4. `patients`
EHR Medical Record demographic base container.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique ID. |
| `clinic_id` | `uuid` | `NOT NULL`, `REFERENCES clinics(id) ON DELETE CASCADE` | Scoping tenant ID. |
| `full_name` | `text` | `NOT NULL` | Patient name. |
| `gender` | `text` | `CHECK (gender IN ('Male', 'Female', 'Other', 'Unknown'))` | Biological gender. |
| `date_of_birth`| `date` | `NOT NULL` | Birth date (for dosage and age computation). |
| `phone` | `text` | - | Contact phone. |
| `email` | `text` | - | Email for portal notifications. |
| `address` | `text` | - | Home address. |
| `emergency_contact_name` | `text` | - | Emergency relative contact. |
| `emergency_contact_phone` | `text` | - | Emergency contact phone. |
| `blood_group`| `text` | - | Medical blood type. |
| `allergies` | `text[]` | - | Array of medical allergies. |
| `medical_history` | `text`| - | Chronic history notes block. |
| `created_at`| `timestamp` | `DEFAULT now()`, `NOT NULL` | Creation timestamp. |
| `updated_at`| `timestamp` | `DEFAULT now()`, `NOT NULL` | Modification timestamp. |

**Indexes**:
* `idx_patients_clinic` (B-tree) on `clinic_id` - Scopes search queries.
* `idx_patients_full_name` (B-tree) on `full_name` - Full-text and prefix search speed.
* `idx_patients_phone` (B-tree) on `phone` - Contact lookup.

---

### 5. `appointments`
Rostered patient visits.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique ID. |
| `clinic_id` | `uuid` | `NOT NULL`, `REFERENCES clinics(id) ON DELETE CASCADE` | Clinic ID. |
| `patient_id`| `uuid` | `NOT NULL`, `REFERENCES patients(id) ON DELETE CASCADE` | Target patient. |
| `doctor_id` | `uuid` | `NOT NULL`, `REFERENCES doctors(id) ON DELETE CASCADE` | Assigned doctor. |
| `appointment_date`| `date` | `NOT NULL` | Target date of visit. |
| `start_time`| `time` | `NOT NULL` | Booked session start time. |
| `end_time` | `time` | `NOT NULL` | Booked session end time. |
| `status` | `text` | `DEFAULT 'scheduled'`, `CHECK (status IN ('scheduled', 'completed', 'canceled', 'no-show', 'in-progress'))` | Current lifecycle state. |
| `reason_for_visit`| `text` | - | Subjective symptoms or purpose of appointment. |
| `notes` | `text` | - | Administrative comments. |
| `created_at`| `timestamp` | `DEFAULT now()`, `NOT NULL` | Booking date. |
| `updated_at`| `timestamp` | `DEFAULT now()`, `NOT NULL` | Update timestamp. |

*Additional Constraints*: `CONSTRAINT check_times CHECK (start_time < end_time)`

**Indexes**:
* `idx_appointments_clinic` (B-tree) on `clinic_id`.
* `idx_appointments_date_time` (B-tree) on `(appointment_date, start_time)` - Roster grid ordering.
* `idx_appointments_doctor_date` (B-tree) on `(doctor_id, appointment_date)` - Prevents double bookings.
* `idx_appointments_patient` (B-tree) on `patient_id` - Retrieves history.

---

### 6. `clinical_records`
Detailed structured clinical encounter logs (SOAP Notes format).

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique ID. |
| `clinic_id` | `uuid` | `NOT NULL`, `REFERENCES clinics(id) ON DELETE CASCADE` | Clinic ID. |
| `patient_id`| `uuid` | `NOT NULL`, `REFERENCES patients(id) ON DELETE CASCADE` | Target patient. |
| `doctor_id` | `uuid` | `NOT NULL`, `REFERENCES doctors(id) ON DELETE CASCADE` | Authenticated practitioner. |
| `appointment_id`| `uuid`| `REFERENCES appointments(id) ON DELETE SET NULL` | Origin appointment. |
| `symptoms` | `text` | - | Subjective patient concerns. |
| `diagnosis` | `text` | `NOT NULL` | Objective medical assessment codes/terms. |
| `vitals` | `jsonb` | - | Dynamic vitals block `{bp, temp, pulse, weight}`. |
| `treatment_plan`| `text`| - | Prescribed treatment regimens. |
| `notes` | `text` | - | Broad narrative clinical remarks. |
| `created_at`| `timestamp` | `DEFAULT now()`, `NOT NULL` | Logged encounter date. |

**Indexes**:
* `idx_records_clinic` (B-tree) on `clinic_id`.
* `idx_records_patient` (B-tree) on `patient_id` - Fetches historical timeline.
* `idx_records_doctor` (B-tree) on `doctor_id` - Practitioner load metrics.

---

### 7. `prescriptions`
Pharmacology dispensing documents mapped directly to clinical records or visits.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique ID. |
| `clinic_id` | `uuid` | `NOT NULL`, `REFERENCES clinics(id) ON DELETE CASCADE` | Clinic ID. |
| `patient_id`| `uuid` | `NOT NULL`, `REFERENCES patients(id) ON DELETE CASCADE` | Patient ID. |
| `doctor_id` | `uuid` | `NOT NULL`, `REFERENCES doctors(id) ON DELETE CASCADE` | Writing doctor. |
| `record_id` | `uuid` | `REFERENCES clinical_records(id) ON DELETE SET NULL` | Mapped diagnosis record. |
| `medications`| `jsonb` | `NOT NULL` | Detailed structured array of medications. |
| `instructions`| `text` | - | Narrative dispensing or dosage advice. |
| `status` | `text` | `DEFAULT 'active'`, `CHECK (status IN ('active', 'filled', 'expired', 'canceled'))` | Lifespan of dispensing file. |
| `created_at`| `timestamp` | `DEFAULT now()`, `NOT NULL` | Prescription timestamp. |

**Indexes**:
* `idx_prescriptions_clinic` (B-tree) on `clinic_id`.
* `idx_prescriptions_patient` (B-tree) on `patient_id` - Fetches pharmacy files.

---

### 8. `invoices`
Accounts Receivable core records.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique invoice ID. |
| `clinic_id` | `uuid` | `NOT NULL`, `REFERENCES clinics(id) ON DELETE CASCADE` | Clinic ID. |
| `patient_id`| `uuid` | `NOT NULL`, `REFERENCES patients(id) ON DELETE CASCADE` | Debtor patient. |
| `appointment_id`| `uuid`| `REFERENCES appointments(id) ON DELETE SET NULL` | Origin encounter. |
| `invoice_number`| `text` | `UNIQUE`, `NOT NULL` | Human-readable receipt number (e.g., INV-009212). |
| `total_amount`| `numeric(10,2)`| `NOT NULL`, `DEFAULT 0.00`, `CHECK (total_amount >= 0)` | Net invoice value. |
| `tax_amount` | `numeric(10,2)`| `NOT NULL`, `DEFAULT 0.00`, `CHECK (tax_amount >= 0)` | Calculated sales/service taxes. |
| `discount_amount`| `numeric(10,2)`| `NOT NULL`, `DEFAULT 0.00`, `CHECK (discount_amount >= 0)`| Credit discount. |
| `due_date` | `date` | `NOT NULL` | Payment deadline date. |
| `status` | `text` | `DEFAULT 'unpaid'`, `CHECK (status IN ('unpaid', 'partially_paid', 'paid', 'voided', 'overdue'))` | Collection status. |
| `created_at`| `timestamp` | `DEFAULT now()`, `NOT NULL` | Entry timestamp. |

**Indexes**:
* `idx_invoices_clinic` (B-tree) on `clinic_id`.
* `idx_invoices_patient` (B-tree) on `patient_id` - Patient accounts file.
* `idx_invoices_status` (B-tree) on `status` - Collections list indexing.

---

### 9. `payments`
Transactional ledger items mapping money to active invoices.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique transaction key. |
| `clinic_id` | `uuid` | `NOT NULL`, `REFERENCES clinics(id) ON DELETE CASCADE` | Clinic ID. |
| `invoice_id`| `uuid` | `NOT NULL`, `REFERENCES invoices(id) ON DELETE CASCADE` | Target parent invoice. |
| `amount` | `numeric(10,2)`| `NOT NULL`, `CHECK (amount > 0)` | Numeric payment value. |
| `payment_method`| `text` | `NOT NULL`, `CHECK (payment_method IN ('cash', 'card', 'bank_transfer', 'insurance', 'digital_wallet'))` | Source tender type. |
| `transaction_reference`| `text`| - | Bank reference, card transaction, or check number. |
| `payment_date`| `timestamp`| `DEFAULT now()`, `NOT NULL` | Exact transaction date. |

**Indexes**:
* `idx_payments_invoice` (B-tree) on `invoice_id` - Mapped payments speed.
* `idx_payments_clinic` (B-tree) on `clinic_id` - Ledger auditing speed.

---

### 10. `insurance_claims`
Adjudication requests sent to third-party underwriters.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique claim key. |
| `clinic_id` | `uuid` | `NOT NULL`, `REFERENCES clinics(id) ON DELETE CASCADE` | Clinic ID. |
| `patient_id`| `uuid` | `NOT NULL`, `REFERENCES patients(id) ON DELETE CASCADE` | Patient. |
| `invoice_id`| `uuid` | `UNIQUE`, `NOT NULL`, `REFERENCES invoices(id) ON DELETE CASCADE` | Originating clinical invoice. |
| `insurance_provider`| `text` | `NOT NULL` | Payer company name (e.g., Star Health, Care Health). |
| `policy_number`| `text` | `NOT NULL` | Patient's active coverage contract ID. |
| `claim_number`| `text` | `UNIQUE` | Underwriter claim serial file ID. |
| `claimed_amount`| `numeric(10,2)`| `NOT NULL`, `CHECK (claimed_amount >= 0)` | Requested value. |
| `approved_amount`| `numeric(10,2)`| `DEFAULT 0.00`, `CHECK (approved_amount >= 0)` | Disbursed value from payer. |
| `status` | `text` | `DEFAULT 'submitted'`, `CHECK (status IN ('submitted', 'processing', 'approved', 'rejected', 'partially_approved'))` | Adjudication workflow status. |
| `submitted_at`| `timestamp`| `DEFAULT now()`, `NOT NULL` | Direct transmission date. |
| `resolved_at`| `timestamp`| - | Settlement date. |

**Indexes**:
* `idx_claims_clinic` (B-tree) on `clinic_id`.
* `idx_claims_patient` (B-tree) on `patient_id`.
* `idx_claims_status` (B-tree) on `status` - Claims tracking view.

---

### 11. `laboratory`
EHR test orders (Pathology, Blood Panels, Diagnostic Imaging).

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique order ID. |
| `clinic_id` | `uuid` | `NOT NULL`, `REFERENCES clinics(id) ON DELETE CASCADE` | Clinic ID. |
| `patient_id`| `uuid` | `NOT NULL`, `REFERENCES patients(id) ON DELETE CASCADE` | Subject patient. |
| `doctor_id` | `uuid` | `NOT NULL`, `REFERENCES doctors(id) ON DELETE CASCADE` | Requesting physician. |
| `test_name` | `text` | `NOT NULL` | Test name (e.g., CBC, Lipid Panel, MRI). |
| `test_category`| `text` | `NOT NULL` | Classification (Hematology, Urine, Radiology). |
| `sample_status`| `text` | `DEFAULT 'not_collected'`, `CHECK (sample_status IN ('not_collected', 'collected', 'in_progress', 'completed'))` | Lab bench lifecycle stage. |
| `results` | `text` | - | Narrative metrics/report results block. |
| `lab_technician_id`| `uuid`| `REFERENCES users(id) ON DELETE SET NULL` | Performing technologist. |
| `created_at`| `timestamp` | `DEFAULT now()`, `NOT NULL` | Test order date. |
| `updated_at`| `timestamp` | `DEFAULT now()`, `NOT NULL` | Last progress date. |

**Indexes**:
* `idx_lab_clinic` (B-tree) on `clinic_id`.
* `idx_lab_patient` (B-tree) on `patient_id` - Patient clinical file labs.
* `idx_lab_status` (B-tree) on `sample_status` - Lab tracking board.

---

### 12. `inventory`
Pharmacy consumables, clinical equipment, and medical stock management.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique primary SKU. |
| `clinic_id` | `uuid` | `NOT NULL`, `REFERENCES clinics(id) ON DELETE CASCADE` | Clinic ID. |
| `item_name` | `text` | `NOT NULL` | Item name (e.g., Amoxicillin 500mg, Nitrile Gloves). |
| `item_category`| `text` | `NOT NULL` | Classification (Medicine, Consumable, Equipment). |
| `sku` | `text` | - | Manufacturer/Stock SKU. |
| `quantity` | `integer` | `NOT NULL`, `DEFAULT 0`, `CHECK (quantity >= 0)` | Current shelf stock. |
| `reorder_level`| `integer` | `NOT NULL`, `DEFAULT 10`, `CHECK (reorder_level >= 0)`| Reorder trigger threshold. |
| `unit_price`| `numeric(10,2)`| `NOT NULL`, `DEFAULT 0.00`, `CHECK (unit_price >= 0)` | Stock unit purchase price. |
| `supplier_name`| `text` | - | Wholesale supplier contact. |
| `created_at`| `timestamp` | `DEFAULT now()`, `NOT NULL` | Created. |
| `updated_at`| `timestamp` | `DEFAULT now()`, `NOT NULL` | Updated. |

*Additional Constraints*: `CONSTRAINT uq_clinic_sku UNIQUE (clinic_id, sku)` - Ensures SKU codes are unique per tenant clinic.

**Indexes**:
* `idx_inventory_clinic` (B-tree) on `clinic_id`.
* `idx_inventory_category` (B-tree) on `item_category` - Stock room sorting.

---

### 13. `reports`
Aggregated analytical parameters and exports.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Report file ID. |
| `clinic_id` | `uuid` | `NOT NULL`, `REFERENCES clinics(id) ON DELETE CASCADE` | Clinic. |
| `report_name`| `text` | `NOT NULL` | Human-readable title of report. |
| `report_type`| `text` | `NOT NULL`, `CHECK (report_type IN ('financial', 'clinical', 'inventory', 'appointments'))` | Categorization type. |
| `parameters`| `jsonb` | - | Filter parameters payload `{start_date, end_date}`. |
| `generated_by`| `uuid` | `REFERENCES users(id) ON DELETE SET NULL` | Requesting operator. |
| `file_url` | `text` | - | Secure cloud storage bucket direct URL. |
| `created_at`| `timestamp` | `DEFAULT now()`, `NOT NULL` | Run timestamp. |

**Indexes**:
* `idx_reports_clinic` (B-tree) on `clinic_id`.

---

### 14. `notifications`
Real-time messaging dispatch center.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Notification ID. |
| `clinic_id` | `uuid` | `REFERENCES clinics(id) ON DELETE CASCADE` | Associated clinic. `NULL` scopes a global update. |
| `user_id` | `uuid` | `REFERENCES users(id) ON DELETE CASCADE` | Recipient staff. `NULL` broadcasts to all. |
| `title` | `text` | `NOT NULL` | Alert title. |
| `message` | `text` | `NOT NULL` | Primary narrative text. |
| `type` | `text` | `DEFAULT 'info'`, `CHECK (type IN ('info', 'success', 'warning', 'error'))` | Semantic style accent trigger. |
| `category` | `text` | `DEFAULT 'system'`, `CHECK (category IN ('system', 'appointment', 'billing', 'lab'))` | Workstream categorization. |
| `read` | `boolean` | `DEFAULT false`, `NOT NULL` | Check status. |
| `created_at`| `timestamp` | `DEFAULT now()`, `NOT NULL` | Dispatch timestamp. |

**Indexes**:
* `idx_notifications_user` (B-tree) on `user_id` WHERE `user_id IS NOT NULL` - Inbox acceleration.
* `idx_notifications_clinic` (B-tree) on `clinic_id`.

---

### 15. `settings`
Practice parameters and compliance configuration options.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Settings primary key. |
| `clinic_id` | `uuid` | `UNIQUE`, `NOT NULL`, `REFERENCES clinics(id) ON DELETE CASCADE` | Target clinic (strict 1:1 limit). |
| `currency` | `text` | `DEFAULT 'USD'`, `NOT NULL` | Ledger currency symbols. |
| `timezone` | `text` | `DEFAULT 'UTC'`, `NOT NULL` | Calendar localized offset zone. |
| `tax_number`| `text` | - | Primary government registration tax ID. |
| `logo_url` | `text` | - | Secure practice branding logo url. |
| `sms_enabled`| `boolean` | `DEFAULT false`, `NOT NULL` | Toggle patient appointment texting. |
| `email_enabled`| `boolean`| `DEFAULT true`, `NOT NULL` | Toggle patient document emailers. |
| `whatsapp_enabled`| `boolean`| `DEFAULT false`, `NOT NULL`| Toggle direct messenger clinical outreach. |
| `auto_backup`| `boolean` | `DEFAULT true`, `NOT NULL` | Automated storage sync trigger. |
| `updated_at`| `timestamp` | `DEFAULT now()`, `NOT NULL` | Modify time. |

---

### 16. `audit_logs`
High-security immutable event log satisfying state compliance criteria.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique log ID. |
| `user_id` | `uuid` | `REFERENCES users(id) ON DELETE SET NULL` | Acting staff ID. |
| `user_name` | `text` | `NOT NULL` | Snapshot copy of actor name. |
| `user_role` | `text` | `NOT NULL` | Snapshot copy of actor role. |
| `action` | `text` | `NOT NULL` | Triggered event category (e.g., UPDATE_PRESC). |
| `entity` | `text` | `NOT NULL` | Target table entity name. |
| `entity_id` | `uuid` | - | Target record primary key. |
| `ip_address`| `text` | - | Origin host connection address. |
| `details` | `text` | - | Narrative trace detailing fields modified. |
| `created_at`| `timestamp` | `DEFAULT now()`, `NOT NULL` | Absolute event execution timestamp. |

**Indexes**:
* `idx_audit_logs_clinic_user` (B-tree) on `user_id` - Staff trace.
* `idx_audit_logs_action` (B-tree) on `action` - Security event categorization.
* `idx_audit_logs_created` (B-tree) on `created_at DESC` - Expedites timeline log audits.

---

## 🎛️ Database Triggers (Automatic Time Sync)

An automated PL/pgSQL function synchronizes the standard `updated_at` timestamps across business tables prior to database-level write transactions.

```sql
create or replace function update_modified_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;
```

This procedure is hooked systematically onto the following models using `BEFORE UPDATE` trigger binds:
1. `clinics`
2. `users`
3. `doctors`
4. `patients`
5. `appointments`
6. `laboratory`
7. `inventory`
8. `settings`

---

## 🔒 Row-Level Security (RLS) Policy Implementations

All tables are set with `ALTER TABLE <name> ENABLE ROW LEVEL SECURITY;`. The policies intercept authentication session tokens and assert the tenancy context dynamically:

```sql
-- Clinics RLS select scope
create policy clinic_select_policy on clinics
  for select using (
    id in (select clinic_id from users where id = auth.uid())
  );

-- Users list multi-tenant visibility
create policy user_select_policy on users
  for select using (
    clinic_id = (select clinic_id from users where id = auth.uid())
  );

-- Profile owner limits update permission
create policy user_update_policy on users
  for update using (
    id = auth.uid()
  );

-- Staff wide patient index management
create policy patient_clinic_policy on patients
  for all using (
    clinic_id = (select clinic_id from users where id = auth.uid())
  );

-- Clinical encounter isolation limits visibility to Doctors, Assistants and Owners
create policy records_doctor_policy on clinical_records
  for all using (
    clinic_id = (select clinic_id from users where id = auth.uid())
    and (select role from users where id = auth.uid()) in ('Doctor', 'Assistant', 'Clinic Owner')
  );

-- Ledger and Finance access isolation (Reception, Accountants, and Owners)
create policy invoice_finance_policy on invoices
  for all using (
    clinic_id = (select clinic_id from users where id = auth.uid())
    and (select role from users where id = auth.uid()) in ('Clinic Owner', 'Accountant', 'Receptionist')
  );

-- Audit log RLS reading restriction
create policy audit_logs_read_policy on audit_logs
  for select using (
    (select role from users where id = auth.uid()) in ('Clinic Owner', 'Admin')
  );
```
