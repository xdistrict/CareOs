import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const url = process.env.VITE_SUPABASE_URL;
const key = process.env.VITE_SUPABASE_ANON_KEY;

if (!url || !key) {
  console.error('Error: VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY must be set in .env');
  process.exit(1);
}

console.log('Using Supabase URL:', url);

async function runVerification() {
  const email = `verify.test.${Date.now()}@gmail.com`;
  const password = `Pass-${Date.now()}!-ABC`;
  const fullName = 'Dr. Verification Test';
  
  console.log(`\nStarting 11-step Live Backend Verification for ${email}...\n`);

  // Step 1: Register a new user using Supabase Authentication
  let step1Passed = false;
  let userSession: any = null;
  let userId = '';
  try {
    const supabase = createClient(url, key, { auth: { persistSession: false } });
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          fullName,
          role: 'practice_owner',
        }
      }
    });

    if (error) throw error;
    if (data.user) {
      userId = data.user.id;
      step1Passed = true;
      console.log('✅ STEP 1: Register User - PASSED (UID:', userId, ')');
    } else {
      console.log('❌ STEP 1: Register User - FAILED (No user returned)');
    }
  } catch (err: any) {
    console.error('❌ STEP 1: Register User - FAILED:', err.message || err);
  }

  if (!step1Passed) return;

  // Step 2: Log in
  let step2Passed = false;
  let authClient: any = null;
  try {
    authClient = createClient(url, key, { auth: { persistSession: false } });
    const { data, error } = await authClient.auth.signInWithPassword({
      email,
      password
    });

    if (error) throw error;
    if (data.session) {
      userSession = data.session;
      step2Passed = true;
      console.log('✅ STEP 2: Log In - PASSED (Token received)');
    } else {
      console.log('❌ STEP 2: Log In - FAILED (No session returned)');
    }
  } catch (err: any) {
    console.error('❌ STEP 2: Log In - FAILED:', err.message || err);
  }

  if (!step2Passed || !authClient) return;

  // Setup Clinic & Update User Profile with Clinic ID to pass RLS Policies
  let clinicId = '';
  try {
    console.log('\n[Prep] Setting up clinic and profile linkage to pass RLS...');
    
    // Create new clinic
    const { data: clinic, error: clinicErr } = await authClient
      .from('clinics')
      .insert({
        name: 'Verification General Clinic',
        slug: `verif-clinic-${Date.now()}`
      })
      .select('*')
      .single();

    if (clinicErr) throw clinicErr;
    clinicId = clinic.id;
    console.log(`[Prep] Created clinic: ${clinic.name} (ID: ${clinicId})`);

    // Update user profile with clinic ID
    const { error: profileErr } = await authClient
      .from('profiles')
      .update({ clinic_id: clinicId })
      .eq('id', userId);

    if (profileErr) throw profileErr;
    console.log('[Prep] Profile updated with clinic_id successfully');
  } catch (err: any) {
    console.error('❌ [Prep] RLS Setup Failed:', err.message || err);
    return;
  }

  // Step 3: Create a patient
  let step3Passed = false;
  let patientId = '';
  try {
    const { data: patient, error } = await authClient
      .from('patients')
      .insert({
        clinic_id: clinicId,
        full_name: 'Jane Doe Verification',
        gender: 'Female',
        date_of_birth: '1995-08-20',
        phone: '+91 99999 88888',
        email: 'jane.doe.verify@example.com',
        address: '123 Testing Lane, Tech City',
        blood_group: 'B+'
      })
      .select('*')
      .single();

    if (error) throw error;
    if (patient) {
      patientId = patient.id;
      step3Passed = true;
      console.log('✅ STEP 3: Create Patient - PASSED (Patient ID:', patientId, ')');
    } else {
      console.log('❌ STEP 3: Create Patient - FAILED (No data returned)');
    }
  } catch (err: any) {
    console.error('❌ STEP 3: Create Patient - FAILED:', err.message || err);
  }

  if (!step3Passed) return;

  // Step 4: Verify the patient exists in Supabase
  let step4Passed = false;
  try {
    const { data: patient, error } = await authClient
      .from('patients')
      .select('*')
      .eq('id', patientId)
      .single();

    if (error) throw error;
    if (patient && patient.full_name === 'Jane Doe Verification') {
      step4Passed = true;
      console.log('✅ STEP 4: Verify Patient Exists - PASSED (Retrieved successfully)');
    } else {
      console.log('❌ STEP 4: Verify Patient Exists - FAILED (Patient not found or name mismatch)');
    }
  } catch (err: any) {
    console.error('❌ STEP 4: Verify Patient Exists - FAILED:', err.message || err);
  }

  // Step 5: Refresh the application (Create a completely new client instance with no saved local state/session)
  let step5Passed = false;
  let freshClient: any = null;
  try {
    freshClient = createClient(url, key, { auth: { persistSession: false } });
    
    // Log in again on the fresh client instance to simulate brand new session
    const { data: sessionData, error: authErr } = await freshClient.auth.signInWithPassword({
      email,
      password
    });

    if (authErr) throw authErr;
    if (sessionData.session) {
      step5Passed = true;
      console.log('✅ STEP 5: Refresh Application - PASSED (Session successfully re-authenticated)');
    } else {
      console.log('❌ STEP 5: Refresh Application - FAILED (Failed to re-authenticate fresh client)');
    }
  } catch (err: any) {
    console.error('❌ STEP 5: Refresh Application - FAILED:', err.message || err);
  }

  if (!step5Passed || !freshClient) return;

  // Step 6: Confirm the patient still exists
  let step6Passed = false;
  try {
    const { data: patient, error } = await freshClient
      .from('patients')
      .select('*')
      .eq('id', patientId)
      .single();

    if (error) throw error;
    if (patient && patient.full_name === 'Jane Doe Verification') {
      step6Passed = true;
      console.log('✅ STEP 6: Confirm Patient Still Exists - PASSED');
    } else {
      console.log('❌ STEP 6: Confirm Patient Still Exists - FAILED (Failed to retrieve patient in new session)');
    }
  } catch (err: any) {
    console.error('❌ STEP 6: Confirm Patient Still Exists - FAILED:', err.message || err);
  }

  // Prep Doctor Profile to satisfy foreign key for clinical items
  let doctorId = '';
  try {
    const { data: doctor, error: docErr } = await freshClient
      .from('doctors')
      .insert({
        clinic_id: clinicId,
        user_id: userId,
        specialty: 'Internal Medicine',
        license_number: `LIC-TEST-${Date.now()}`,
        consultation_fee: 650.00
      })
      .select('*')
      .single();

    if (docErr) throw docErr;
    doctorId = doctor.id;
    console.log(`[Prep] Doctor Profile created (ID: ${doctorId})`);
  } catch (err: any) {
    console.error('❌ [Prep] Doctor Setup Failed:', err.message || err);
    return;
  }

  // Step 7: Create an appointment
  let step7Passed = false;
  let appointmentId = '';
  try {
    const { data: appointment, error } = await freshClient
      .from('appointments')
      .insert({
        clinic_id: clinicId,
        patient_id: patientId,
        doctor_id: doctorId,
        appointment_date: '2026-07-15',
        start_time: '10:00:00',
        end_time: '10:30:00',
        status: 'scheduled',
        reason_for_visit: 'Comprehensive medical verification session.',
        notes: 'Pre-op assessment.'
      })
      .select('*')
      .single();

    if (error) throw error;
    if (appointment) {
      appointmentId = appointment.id;
      step7Passed = true;
      console.log('✅ STEP 7: Create Appointment - PASSED (Appointment ID:', appointmentId, ')');
    } else {
      console.log('❌ STEP 7: Create Appointment - FAILED (No data returned)');
    }
  } catch (err: any) {
    console.error('❌ STEP 7: Create Appointment - FAILED:', err.message || err);
  }

  // Step 8: Create a prescription
  let step8Passed = false;
  let prescriptionId = '';
  try {
    const { data: prescription, error } = await freshClient
      .from('prescriptions')
      .insert({
        clinic_id: clinicId,
        patient_id: patientId,
        doctor_id: doctorId,
        medications: [
          { name: 'Metformin', dosage: '500mg', frequency: '1-0-1', duration: '30 days' },
          { name: 'Atorvastatin', dosage: '10mg', frequency: '0-0-1', duration: '30 days' }
        ],
        instructions: 'Take medications with food as instructed.',
        status: 'active'
      })
      .select('*')
      .single();

    if (error) throw error;
    if (prescription) {
      prescriptionId = prescription.id;
      step8Passed = true;
      console.log('✅ STEP 8: Create Prescription - PASSED (Prescription ID:', prescriptionId, ')');
    } else {
      console.log('❌ STEP 8: Create Prescription - FAILED (No data returned)');
    }
  } catch (err: any) {
    console.error('❌ STEP 8: Create Prescription - FAILED:', err.message || err);
  }

  // Step 9: Order a lab test
  let step9Passed = false;
  let labReportId = '';
  try {
    const { data: labReport, error } = await freshClient
      .from('laboratory')
      .insert({
        clinic_id: clinicId,
        patient_id: patientId,
        doctor_id: doctorId,
        test_name: 'HbA1c & Fasting Blood Sugar',
        test_category: 'Biochemistry',
        sample_status: 'collected'
      })
      .select('*')
      .single();

    if (error) throw error;
    if (labReport) {
      labReportId = labReport.id;
      step9Passed = true;
      console.log('✅ STEP 9: Order Lab Test - PASSED (Lab Report ID:', labReportId, ')');
    } else {
      console.log('❌ STEP 9: Order Lab Test - FAILED (No data returned)');
    }
  } catch (err: any) {
    console.error('❌ STEP 9: Order Lab Test - FAILED:', err.message || err);
  }

  if (!step9Passed) return;

  // Step 10: Upload a lab report (updating status and results)
  let step10Passed = false;
  try {
    const { data: updatedReport, error } = await freshClient
      .from('laboratory')
      .update({
        sample_status: 'completed',
        results: JSON.stringify({
          parameters: [
            { name: 'HbA1c', value: '5.8', referenceRange: '4.0 - 5.6', unit: '%', status: 'high' },
            { name: 'Fasting Blood Sugar', value: '98', referenceRange: '70 - 100', unit: 'mg/dL', status: 'normal' }
          ],
          notes: 'Pre-diabetic range indicated. Advised low GI diet and regular cardiovascular exercise.',
          technician: 'Verification Lab Assistant',
          digitalSignature: 'VERIFIED_DIGITAL_SIG_HASH_2026',
          verifiedBy: 'Dr. Verification Test'
        })
      })
      .eq('id', labReportId)
      .select('*')
      .single();

    if (error) throw error;
    if (updatedReport && updatedReport.sample_status === 'completed') {
      step10Passed = true;
      console.log('✅ STEP 10: Upload Lab Report - PASSED (Results and status updated successfully)');
    } else {
      console.log('❌ STEP 10: Upload Lab Report - FAILED (Status not updated to completed)');
    }
  } catch (err: any) {
    console.error('❌ STEP 10: Upload Lab Report - FAILED:', err.message || err);
  }

  // Step 11: Generate an invoice
  let step11Passed = false;
  let invoiceId = '';
  try {
    const { data: invoice, error } = await freshClient
      .from('invoices')
      .insert({
        clinic_id: clinicId,
        patient_id: patientId,
        invoice_number: `INV-VERIFY-${Date.now()}`,
        total_amount: 1150.00,
        tax_amount: 150.00,
        discount_amount: 0.00,
        due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 7 days from now
        status: 'unpaid'
      })
      .select('*')
      .single();

    if (error) throw error;
    if (invoice) {
      invoiceId = invoice.id;
      step11Passed = true;
      console.log('✅ STEP 11: Generate Invoice - PASSED (Invoice ID:', invoiceId, ')');
    } else {
      console.log('❌ STEP 11: Generate Invoice - FAILED (No data returned)');
    }
  } catch (err: any) {
    console.error('❌ STEP 11: Generate Invoice - FAILED:', err.message || err);
  }

  console.log('\n========================================');
  console.log('Live Backend Verification Completed!');
  console.log('========================================');
  console.log(`Step 1: Register User             : ${step1Passed ? 'PASS' : 'FAIL'}`);
  console.log(`Step 2: Log In                    : ${step2Passed ? 'PASS' : 'FAIL'}`);
  console.log(`Step 3: Create Patient            : ${step3Passed ? 'PASS' : 'FAIL'}`);
  console.log(`Step 4: Verify Patient Exists     : ${step4Passed ? 'PASS' : 'FAIL'}`);
  console.log(`Step 5: Refresh Application       : ${step5Passed ? 'PASS' : 'FAIL'}`);
  console.log(`Step 6: Confirm Patient Exists    : ${step6Passed ? 'PASS' : 'FAIL'}`);
  console.log(`Step 7: Create Appointment        : ${step7Passed ? 'PASS' : 'FAIL'}`);
  console.log(`Step 8: Create Prescription       : ${step8Passed ? 'PASS' : 'FAIL'}`);
  console.log(`Step 9: Order Lab Test            : ${step9Passed ? 'PASS' : 'FAIL'}`);
  console.log(`Step 10: Upload Lab Report        : ${step10Passed ? 'PASS' : 'FAIL'}`);
  console.log(`Step 11: Generate Invoice         : ${step11Passed ? 'PASS' : 'FAIL'}`);
  console.log('========================================\n');
}

runVerification().catch(console.error);
