# CareOS - API and Service Integrations Specification

This document details the backend REST endpoints, client-side database protocols, third-party communication layers, and local simulation APIs powering CareOS.

---

## 🌐 1. Backend REST API Endpoints (Express Server)

The CareOS server serves as a secure gateway, proxying external requests to protect confidential credentials from client-side exposure.

### POST `/api/ai/generate`
Dispatches prompts to the Google Gemini Large Language Model (LLM) engine for medical summarization, translation, prescription checking, and voice-to-text semantic transcription.

* **Authentication Required**: Yes (Valid CareOS User JWT Session token expected)
* **Access Control Permissions**: Doctors, Assistants, and Clinic Owners.
* **HTTP Headers**:
  ```http
  Content-Type: application/json
  ```
* **Request Payload**:
  ```json
  {
    "prompt": "Summarize the following clinical encounter notes: Patient presents with persistent rhinorrhea and dry non-productive cough...",
    "systemInstruction": "You are an expert clinical scribe. Summarize the encounter in standard SOAP note format.",
    "model": "gemini-2.5-flash"
  }
  ```
* **Response Payload (Success - 200 OK)**:
  ```json
  {
    "text": "### Subjective\n- Patient reports persistent nasal discharge and a dry, hacking cough.\n\n### Objective\n- No active vitals recorded. Nose and throat examine pending.\n\n### Assessment\n- Probable viral upper respiratory tract infection.\n\n### Plan\n- Suggest increase fluid intake, rest, and symptomatic relief OTC."
  }
  ```
* **Response Payload (Error - 400 Bad Request / Missing Key)**:
  ```json
  {
    "error": "GEMINI_API_KEY is not configured",
    "fallback": true,
    "message": "Gemini API Key is missing. Please configure it in your Settings, or utilize the built-in simulated AI mode."
  }
  ```
* **Response Payload (Error - 500 Internal Server Error)**:
  ```json
  {
    "error": "Gemini API execution failed",
    "message": "API quota limit exceeded. Please verify billing status."
  }
  ```

---

## 🛡️ 2. Client-Side Supabase Data API Integration

Client-side data fetching directly queries Supabase PostgreSQL via secure **PostgREST** endpoints. RLS policies intercept these requests at the database layer.

### Core Query Patterns

#### A. Fetching Active Patients for the Tenant
```typescript
import { supabase } from '../supabase/client';

async function getClinicPatients() {
  const { data, error } = await supabase
    .from('patients')
    .select('id, full_name, date_of_birth, phone, allergies')
    .order('full_name', { ascending: true });
    
  if (error) throw error;
  return data;
}
```

#### B. Inserting a New Clinical SOAP Record (Audit Log Companion)
```typescript
async function createClinicalRecord(recordData: any) {
  // 1. Write the Clinical Record
  const { data, error: recordError } = await supabase
    .from('clinical_records')
    .insert([recordData])
    .select();
    
  if (recordError) throw recordError;

  // 2. Audit Trail logging (HIPAA Compliance)
  await supabase
    .from('audit_logs')
    .insert([{
      action: 'CREATE_CLINICAL_RECORD',
      entity: 'clinical_records',
      entity_id: data[0].id,
      user_name: recordData.doctor_name,
      user_role: 'Doctor',
      details: `Encounter details recorded for Patient: ${recordData.patient_id}`
    }]);

  return data;
}
```

---

## 📴 3. Local Simulation API Engine (`dbSim.ts`)

To ensure flawless operation in bandwidth-constrained clinical settings or offline-first sandboxes, CareOS includes a robust, schema-matched local simulation engine (`dbSim`). This module mirrors Supabase models using localized state and sync queues.

### Master Registry Operations

#### `dbSim.getPatients()`
Returns the complete collection of active patient records currently in local context memory.
* **Return Type**: `SimulatedPatient[]`

#### `dbSim.getAppointments()`
Retrieves scheduled clinic appointments including cross-joined references for Patient and Doctor profiles.
* **Return Type**: `SimulatedAppointment[]`

#### `dbSim.addPatient(patient)`
Adds a patient record to the local offline cache.
* **Parameters**: `Omit<SimulatedPatient, 'id' | 'createdAt'>`
* **Response**: `SimulatedPatient` (With newly generated UUID and timestamps).

#### `dbSim.addClinicalRecord(record)`
Appends SOAP notes, Dynamic Vitals JSON block, and diagnosed conditions.
* **Parameters**: `Omit<SimulatedClinicalRecord, 'id' | 'date'>`
* **Response**: `SimulatedClinicalRecord`

#### `dbSim.addInvoice(invoice)`
Enters a financial ledger bill to Accounts Receivable.
* **Parameters**: `Omit<SimulatedInvoice, 'id' | 'invoiceNumber' | 'date'>`
* **Response**: `SimulatedInvoice` (Automatically calculates invoice numbers sequentially).

#### `dbSim.addClaim(claim)`
Creates a third-party insurance adjudication docket file.
* **Parameters**: `Omit<SimulatedInsuranceClaim, 'id' | 'date'>`
* **Response**: `SimulatedInsuranceClaim`

---

## 📡 4. SMS & Patient Communication Gateway (Mock Protocol)

Settings toggles like `sms_enabled` or `whatsapp_enabled` hook into client-side dispatch proxies. In production environments, these trigger Twilio API payloads.

### Standard Notification Format (JSON Payload)
```json
{
  "to": "+919876543210",
  "channel": "sms",
  "type": "appointment_reminder",
  "payload": {
    "patientName": "Sunita Sharma",
    "doctorName": "Dr. Ramesh Nair",
    "date": "2026-07-09",
    "time": "10:30 AM",
    "clinicName": "City Health CareOS Clinic"
  }
}
```
* **Production Endpoint Hook**: `POST https://api.careos-ehr.com/v1/integrations/notify`
* **Bearer Token Header**: `Authorization: Bearer <INTEGRATION_TOKEN>`
