# CareOS - Enterprise User Operator Manual

Welcome to the CareOS Clinical Operating System user manual. This manual provides role-specific guidelines and Standard Operating Procedures (SOPs) to guide clinic staff in managing daily patient care, billing, scheduling, lab testing, and security administration.

---

## 👥 Role Matrix and Access Permissions

CareOS features Role-Based Access Control (RBAC). Use the table below to find your role's primary capabilities and navigation permissions.

| User Role | Primary Dashboard View | Accessible Modules | Key Operational Duties |
| :--- | :--- | :--- | :--- |
| **Practice Owner** | Practice Analytics Dashboard | All Modules | Financial reviews, staff audits, clinical settings, practice setup. |
| **Doctor** | Practitioner Console | Patients, EHR, Prescriptions, Labs | Clinical charting (SOAP Notes), writing prescriptions, requesting labs. |
| **Receptionist** | Front-Desk Calendar Console | Appointments, Queue, Patient Intake | Booking, check-ins, waiting list triage, initial cash collections. |
| **Lab Technician** | Laboratory Workflow Panel | Lab Tests, Pathology Samples | Sample logging, diagnostic reporting, uploading test results. |
| **Accountant** | Financial Billing Ledger | Invoices, Payments, Claims, Audits | Cash reconciliation, insurance claims adjudication, tax reporting. |
| **Super Admin** | Core System Administration | Global Accounts, System-wide Audit Trails | DB health tracking, security configuration, clinic onboarding. |

---

## 🏢 1. Practice Owner Guide

As a **Practice Owner (or Clinic Director)**, you are responsible for setup configurations, operational quality, and financial health.

### Workflow: Initial Practice Setup
1. **Onboarding Wizard**: After your initial login, the **Practice Setup Wizard** will open automatically. Complete your clinic's business name, registration details, tax numbers, and currency settings.
2. **Setup Clinic Roster**: Define working days (e.g., Mon–Fri) and standard operational hours (e.g., 09:00 AM – 06:00 PM).
3. **Register Staff Members**: Go to the **Admin Console** and create accounts for your Doctors, Receptionists, and support staff. Provide their work emails and assign their respective roles.
4. **Configure Practice Branding**: Upload your clinic's logo under **Settings** to automatically include it on invoices and diagnostic printouts.

---

## 🥼 2. Doctor / Practitioner Guide

As a **Doctor**, the core of your day is spent inside the **EHR Console**, charting clinical encounters and prescribing therapies.

### Workflow: Patient Consultation & SOAP Charting
1. **Queue Triage**: On your dashboard, review the "Active Queue." Patients marked as **Checked In** or **In Consultation** are ready for review. Select a patient to open their EHR profile.
2. **Accessing Clinical History**: Review the patient's timeline, including previous prescriptions, vital trends, laboratory histories, and active drug allergies.
3. **Recording SOAP Notes**:
   * **Subjective**: Record the patient's subjective symptoms and chief concerns.
   * **Objective (Vitals)**: Enter physical vitals including Blood Pressure (BP), Pulse Rate, Temperature, and SpO2.
   * **Assessment (Diagnosis)**: Enter objective diagnoses. Utilize the **Gemini AI Clinical Scribe** to auto-summarize unstructured notes into structured ICD-10 formats.
   * **Plan**: Detail treatment plans, clinical advice, and follow-up schedules.
4. **Writing Prescriptions**: Enter medications (dosage, frequency, duration, and instructions). The system automatically cross-references stock counts in the **Pharmacy Inventory**.
5. **Ordering Diagnostic Tests**: If lab work is required, click **Request Lab/Pathology**, select the desired panels (e.g., CBC, Lipid, X-Ray), and submit. The request will route instantly to the Lab Technician's queue.

---

## 📅 3. Receptionist / Front-Desk Guide

As a **Receptionist**, you manage the operational flow, intake, and scheduling grid of the practice.

### Workflow: Patient Check-In and Queue Triage
1. **Scheduling Appointments**:
   * Open the **Appointments Calendar**.
   * Select a time slot on the calendar or click **Book Appointment**.
   * Search for an existing patient or click **Add New Patient** to record demographics.
   * Select the assigned Doctor and save the booking.
2. **Managing Patient Intake**:
   * When a patient arrives, search for them in the **Master Patient Index**.
   * Verify contact details and emergency contact records.
   * Click **Check-In**. This adds the patient to the active doctor's queue and changes their status to **Waiting**.
3. **Managing Walk-In Emergencies**:
   * If a patient arrives without a booking, open **Queue Management**.
   * Click **Add Walk-In**, input their basic details, select their triage level (Normal, Urgent, Emergent), and assign them to an available doctor.

---

## 🧪 4. Lab Technician Guide

As a **Lab Technician**, you process test orders, track samples, and publish diagnostic findings.

### Workflow: Laboratory Processing
1. **Active Lab Orders Queue**: Review the **Laboratory Management Console** for active test orders. Filter by categories: Hematology, Biochemistry, Radiology, etc.
2. **Sample Collection**:
   * Select an order marked as **Sample Pending**.
   * Once blood, urine, or tissue samples are collected from the patient, click **Collect Sample**. The status changes to **In Progress** and assigns a unique sample barcode ID.
3. **Entering Test Results**:
   * Once diagnostic assays or imaging studies are completed, select the active sample order.
   * Key in the test measurements, reference values, and clinical impressions in the **Results Console**.
   * Click **Approve and Sign-off**. The status changes to **Completed**, and the results are automatically pinned to the patient's EHR profile, notifying the prescribing Doctor.

---

## 💳 5. Accountant / Billing Specialist Guide

As an **Accountant**, you oversee invoicing, collect payments, manage the general ledger, and file insurance claims.

### Workflow: Invoicing, Payments, and Insurance Claims
1. **Generating Invoices**:
   * After a consultation is completed, open **Billing Management**.
   * The system auto-generates a draft invoice populated with the doctor's consultation fee, ordered lab panels, and dispensed pharmacy drugs.
   * Apply any clinic discount policies or local tax numbers. Click **Authorize & Issue Invoice**.
2. **Processing Payments (Cash/Card/Digital)**:
   * Select an issued invoice marked as **Unpaid** or **Partially Paid**.
   * Click **Record Payment**, select the payment method (Cash, Card, UPI, Bank Transfer), enter the amount, and save.
   * The invoice status updates to **Paid**, and a receipt is generated.
3. **Insurance Claims Adjudication**:
   * For patients with health insurance coverage, select the **Insurance Adjudication Portal**.
   * Input the patient's insurance provider (e.g., Star Health) and policy contract number.
   * Review the pre-populated invoice line items, assign appropriate billing codes, and click **Submit Claim**.
   * The claim status changes to **Submitted**. Once the underwriter reviews the request, record it as **Approved** (recording the disbursed amount) or **Rejected** (re-routing outstanding balances to the patient's ledger).

---

## 🔐 6. Super Admin Console

Super Admins configure global platform parameters and monitor security compliance.

### Operational Protocols: Security Auditing
1. **Accessing the Audit Logs**: Open the **Super Admin Console** and go to **Compliance & Security Logs**.
2. **Reviewing Activity**: Analyze the system-wide event log. Every sensitive action (e.g., record updates, prescription deletions, payment voids) logs the user identity, role, client IP address, target entity, and timestamp.
3. **Tenant Lifecycles**: View active, suspended, or trial clinic clinics. Suspend accounts for non-compliance or contract expirations.
