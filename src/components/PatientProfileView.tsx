/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  X, User, Phone, Mail, MapPin, Heart, ShieldAlert, Edit2, Trash2, 
  Download, Upload, FileText, Calendar, Plus, Pill, FlaskConical, 
  CreditCard, ShieldCheck, Activity, Eye, Stethoscope, Sparkles, AlertCircle,
  TrendingUp, Dumbbell, ClipboardList, Scissors, Check, MessageSquare
} from 'lucide-react';
import { dbService, PatientRecord, PatientDocument } from '../lib/dbService';
import { useToast } from '../contexts/ToastContext';
import { useAuth } from '../contexts/AuthContext';

interface PatientProfileViewProps {
  patient: PatientRecord;
  onBack: () => void;
  onUpdate: (updated: PatientRecord) => void;
}

type SubTabType = 'timeline' | 'medical' | 'specialty' | 'documents' | 'ai_assist';

export default function PatientProfileView({ patient: initialPatient, onBack, onUpdate }: PatientProfileViewProps) {
  const { showToast } = useToast();
  const { user, logAction, auditLogs } = useAuth();
  
  const [patient, setPatient] = useState<PatientRecord>(initialPatient);
  const [activeSubTab, setActiveSubTab] = useState<SubTabType>('timeline');

  // Sub-states
  const [timelineItems, setTimelineItems] = useState<any[]>([]);
  const [timelineFilter, setTimelineFilter] = useState<string>('all');
  const [timelineSearch, setTimelineSearch] = useState<string>('');

  // Practice type specialty view toggle
  const [selectedPracticeType, setSelectedPracticeType] = useState<string>('GP'); // GP, Dental, Physio, Pathology, Diagnostic

  // Specialty: GP vitals states
  const [bp, setBp] = useState(patient.specialtyData?.generalPhysician?.vitals?.bp || '120/80');
  const [pulse, setPulse] = useState(patient.specialtyData?.generalPhysician?.vitals?.pulse || '72');
  const [temp, setTemp] = useState(patient.specialtyData?.generalPhysician?.vitals?.temp || '98.6');
  const [spo2, setSpo2] = useState(patient.specialtyData?.generalPhysician?.vitals?.spo2 || '98');
  const [clinicalNotes, setClinicalNotes] = useState(patient.specialtyData?.generalPhysician?.clinicalNotes || '');
  const [gpDiagnosis, setGpDiagnosis] = useState(patient.specialtyData?.generalPhysician?.diagnosis || '');

  // Specialty: Dental state
  const [dentalChart, setDentalChart] = useState<{ [tooth: string]: { status: string; notes: string } }>(
    patient.specialtyData?.dental?.dentalChart || {
      '11': { status: 'Healthy', notes: 'No caries' },
      '12': { status: 'Healthy', notes: '' },
      '46': { status: 'Caries', notes: 'Mesial decay' },
      '36': { status: 'Restored', notes: 'Composite fill 2025' }
    }
  );
  const [selectedTooth, setSelectedTooth] = useState<string>('46');
  const [toothStatus, setToothStatus] = useState<string>('Caries');
  const [toothNotes, setToothNotes] = useState<string>('');

  // Specialty: Physiotherapy states
  const [exercisePlan, setExercisePlan] = useState(patient.specialtyData?.physiotherapy?.exercisePlan || 'Rotator cuff band resistance, 3 sets of 10 daily.');
  const [physioNotes, setPhysioNotes] = useState(patient.specialtyData?.physiotherapy?.sessionNotes || 'Patient reported 10% reduction in passive shoulder stiffness.');
  const [physioProgress, setPhysioProgress] = useState(patient.specialtyData?.physiotherapy?.progressTracking || 'Shoulder abduction increased to 125 degrees.');

  // Specialty: Pathology & Diagnostic
  const [pathologySampleHistory, setPathologySampleHistory] = useState(patient.specialtyData?.pathology?.sampleHistory || 'Serum sample blood collected at 08:30 AM.');
  const [pathologyReports, setPathologyReports] = useState(patient.specialtyData?.pathology?.testReports || 'HbA1c: 6.4% (Pre-diabetic threshold).');
  const [diagnosticImaging, setDiagnosticImaging] = useState(patient.specialtyData?.diagnosticCenter?.imagingReports || 'X-Ray Left Shoulder: Clear articular surface, no subluxation.');

  // Medical alerts editing
  const [newAlert, setNewAlert] = useState('');
  const [alerts, setAlerts] = useState<string[]>(patient.medicalAlerts || []);

  // Document states
  const [documents, setDocuments] = useState<PatientDocument[]>(patient.documents || []);
  const [docNameInput, setDocNameInput] = useState('');
  const [docTypeSelect, setDocTypeSelect] = useState<PatientDocument['type']>('PDF');
  const [previewDoc, setPreviewDoc] = useState<PatientDocument | null>(null);

  // Sync state whenever patient updates
  useEffect(() => {
    setPatient(initialPatient);
    setAlerts(initialPatient.medicalAlerts || []);
    setDocuments(initialPatient.documents || []);
  }, [initialPatient]);

  // Construct consolidated 360° Patient Timeline from dbService
  useEffect(() => {
    const appointments = dbService.getAppointments().filter(a => a.patientId === patient.id || String(a.patientName || '').toLowerCase() === String(patient.name || '').toLowerCase());
    const prescriptions = dbService.getPrescriptions().filter(p => p.patientId === patient.id || String(p.patientName || '').toLowerCase() === String(patient.name || '').toLowerCase());
    const labReports = dbService.getLabReports().filter(l => l.patientId === patient.id || String(l.patientName || '').toLowerCase() === String(patient.name || '').toLowerCase());
    const claims = dbService.getClaims().filter(c => c.patientId === patient.id || String(c.patientName || '').toLowerCase() === String(patient.name || '').toLowerCase());
    const invoices = dbService.getInvoices().filter(i => i.patientId === patient.id || String(i.patientName || '').toLowerCase() === String(patient.name || '').toLowerCase());

    let items: any[] = [];

    appointments.forEach(apt => {
      items.push({
        id: apt.id,
        date: apt.date,
        time: apt.time,
        category: 'appointment',
        title: `Appointment with ${apt.doctorName}`,
        details: `Specialty: ${apt.specialty} | Status: ${(apt.status || '').replace('_', ' ').toUpperCase()}`,
        badgeColor: 'bg-success-50 dark:bg-success-950 text-success-700 dark:text-success-400'
      });
    });

    prescriptions.forEach(rx => {
      items.push({
        id: rx.id,
        date: rx.date,
        time: 'Morning',
        category: 'prescription',
        title: `Prescription #${rx.id}`,
        details: `Medications: ${rx.medications} | Issued by: ${rx.doctorName}`,
        badgeColor: 'bg-violet-50 dark:bg-violet-950 text-violet-700 dark:text-violet-400'
      });
    });

    labReports.forEach(lab => {
      items.push({
        id: lab.id,
        date: lab.date,
        time: 'Diagnostics',
        category: 'lab',
        title: `Lab Test: ${lab.testName}`,
        details: `ID: ${lab.id} | Priority: ${String(lab.priority || '').toUpperCase()} | Status: ${String(lab.status || '').toUpperCase()}`,
        badgeColor: 'bg-warning-50 dark:bg-warning-950 text-warning-700 dark:text-warning-400'
      });
    });

    claims.forEach(claim => {
      items.push({
        id: claim.id,
        date: claim.date,
        time: 'Insurance',
        category: 'claim',
        title: `Claim #${claim.id} Submitted`,
        details: `Provider: ${claim.provider} | Gross Amt: ₹${claim.amount} | Status: ${String(claim.status || '').toUpperCase()}`,
        badgeColor: 'bg-danger-50 dark:bg-danger-950 text-danger-700 dark:text-danger-400'
      });
    });

    invoices.forEach(inv => {
      items.push({
        id: inv.id,
        date: inv.date,
        time: 'Billing',
        category: 'invoice',
        title: `Invoice #${inv.id} Finalized`,
        details: `Gross Amount: ₹${inv.amount.toLocaleString('en-IN')} | Payment status: ${String(inv.status || '').toUpperCase()}`,
        badgeColor: 'bg-accent-50 dark:bg-accent-950 text-accent-700 dark:text-accent-400'
      });
    });

    // Add Simulated Follow-up Items for comprehensive clinical care
    items.push({
      id: 'fol-1',
      date: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
      time: '04:00 PM',
      category: 'followup',
      title: 'Scheduled Teleconsult Follow-up',
      details: 'Post-medication review call with Dr. Alexander Mercer.',
      badgeColor: 'bg-brand-50 dark:bg-brand-950 text-brand-700 dark:text-brand-400'
    });

    // Retrieve and append administrative audit logs concerning this patient's record
    const patientAuditLogs = (auditLogs || []).filter(
      (log) => log.entityId === patient.id || (log.details && log.details.includes(patient.name))
    );
    patientAuditLogs.forEach((log) => {
      items.push({
        id: log.id,
        date: log.String(createdAt || '').split('T')[0],
        time: new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        category: 'audit',
        title: `Audit: ${(log.action || '').replace(/_/g, ' ')}`,
        details: `${log.details} (Performed by ${log.userName} [${log.userRole}])`,
        badgeColor: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
      });
    });

    // Sort chronologically (newest first)
    items.sort((a, b) => b.date.localeCompare(a.date));

    setTimelineItems(items);
  }, [patient, auditLogs]);

  const handleAddAlert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!String(newAlert || '').trim()) return;
    const updatedAlerts = [...alerts, String(newAlert || '').trim()];
    setAlerts(updatedAlerts);
    setNewAlert('');

    const updatedPatient: PatientRecord = {
      ...patient,
      medicalAlerts: updatedAlerts
    };
    dbService.updatePatient(updatedPatient);
    onUpdate(updatedPatient);
    logAction('PATIENT_UPDATE', 'Patient', `Added medical alert: "${String(newAlert || '').trim()}" for ${patient.name}`, patient.id);
    showToast('Success', 'success', 'Critical Medical Alert added.');
  };

  const handleRemoveAlert = (alertToRemove: string) => {
    const updatedAlerts = alerts.filter(a => a !== alertToRemove);
    setAlerts(updatedAlerts);

    const updatedPatient: PatientRecord = {
      ...patient,
      medicalAlerts: updatedAlerts
    };
    dbService.updatePatient(updatedPatient);
    onUpdate(updatedPatient);
    logAction('PATIENT_UPDATE', 'Patient', `Removed medical alert: "${alertToRemove}" for ${patient.name}`, patient.id);
    showToast('Alert Cleared', 'info', 'Medical alert removed.');
  };

  // Specialty Saving
  const handleSaveGPVitals = () => {
    const updatedPatient: PatientRecord = {
      ...patient,
      specialtyData: {
        ...patient.specialtyData,
        generalPhysician: {
          vitals: { bp, pulse, temp, spo2 },
          clinicalNotes,
          diagnosis: gpDiagnosis
        }
      }
    };
    dbService.updatePatient(updatedPatient);
    onUpdate(updatedPatient);
    logAction('PATIENT_UPDATE', 'Patient', `Updated GP Specialty data for ${patient.name}`, patient.id);
    showToast('GP Data Saved', 'success', 'Vitals and diagnosis saved.');
  };

  const handleUpdateToothStatus = () => {
    const updatedChart = {
      ...dentalChart,
      [selectedTooth]: { status: toothStatus, notes: toothNotes }
    };
    setDentalChart(updatedChart);

    const updatedPatient: PatientRecord = {
      ...patient,
      specialtyData: {
        ...patient.specialtyData,
        dental: {
          ...patient.specialtyData?.dental,
          dentalChart: updatedChart,
          toothHistory: patient.specialtyData?.dental?.toothHistory || 'Underwent clinical crown evaluation.'
        }
      }
    };
    dbService.updatePatient(updatedPatient);
    onUpdate(updatedPatient);
    logAction('PATIENT_UPDATE', 'Patient', `Updated Dental Tooth #${selectedTooth} to ${toothStatus} for ${patient.name}`, patient.id);
    showToast('Tooth Updated', 'success', `Tooth #${selectedTooth} marked as ${toothStatus}.`);
    setToothNotes('');
  };

  const handleSavePhysio = () => {
    const updatedPatient: PatientRecord = {
      ...patient,
      specialtyData: {
        ...patient.specialtyData,
        physiotherapy: {
          exercisePlan,
          sessionNotes: physioNotes,
          progressTracking: physioProgress
        }
      }
    };
    dbService.updatePatient(updatedPatient);
    onUpdate(updatedPatient);
    logAction('PATIENT_UPDATE', 'Patient', `Updated Physiotherapy specialty records for ${patient.name}`, patient.id);
    showToast('Physiotherapy Record Saved', 'success', 'Exercise goals and progress saved.');
  };

  const handleSavePathologyAndDiagnostics = () => {
    const updatedPatient: PatientRecord = {
      ...patient,
      specialtyData: {
        ...patient.specialtyData,
        pathology: {
          sampleHistory: pathologySampleHistory,
          testReports: pathologyReports
        },
        diagnosticCenter: {
          imagingReports: diagnosticImaging
        }
      }
    };
    dbService.updatePatient(updatedPatient);
    onUpdate(updatedPatient);
    logAction('PATIENT_UPDATE', 'Patient', `Updated Diagnostic/Pathology lab records for ${patient.name}`, patient.id);
    showToast('Labs & Diagnostic Saved', 'success', 'Specimen notes and reports finalized.');
  };

  // Document upload simulation
  const handleDocUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!String(docNameInput || '').trim()) return;

    const newDoc: PatientDocument = {
      id: `doc-${Date.now()}`,
      name: String(docNameInput || '').trim().endsWith('.pdf') || String(docNameInput || '').trim().endsWith('.png') || String(docNameInput || '').trim().endsWith('.jpg')
        ? String(docNameInput || '').trim() 
        : `${String(docNameInput || '').trim()}.pdf`,
      type: docTypeSelect,
      url: '#',
      size: `${(Math.random() * 2 + 0.1).toFixed(1)} MB`,
      uploadedAt: new Date().toISOString()
    };

    const updatedDocs = [newDoc, ...documents];
    setDocuments(updatedDocs);
    setDocNameInput('');

    const updatedPatient: PatientRecord = {
      ...patient,
      documents: updatedDocs
    };
    dbService.updatePatient(updatedPatient);
    onUpdate(updatedPatient);
    logAction('PATIENT_UPDATE', 'Patient', `Uploaded document "${newDoc.name}" (${newDoc.type}) for ${patient.name}`, patient.id);
    showToast('Document Added', 'success', `"${newDoc.name}" cataloged in patient vault.`);
  };

  const handleDocDelete = (docId: string) => {
    const updatedDocs = documents.filter(d => d.id !== docId);
    setDocuments(updatedDocs);

    const updatedPatient: PatientRecord = {
      ...patient,
      documents: updatedDocs
    };
    dbService.updatePatient(updatedPatient);
    onUpdate(updatedPatient);
    logAction('PATIENT_UPDATE', 'Patient', `Deleted document ID ${docId} from ${patient.name}`, patient.id);
    showToast('Document Deleted', 'info', 'File removed from vault.');
  };

  // Simulated Medical Profile edit saving
  const [allergiesInput, setAllergiesInput] = useState(patient.medicalInfo?.allergies.join(', ') || '');
  const [chronicInput, setChronicInput] = useState(patient.medicalInfo?.chronicDiseases.join(', ') || '');
  const [medHistory, setMedHistory] = useState(patient.medicalInfo?.pastMedicalHistory || '');
  const [surgHistory, setSurgHistory] = useState(patient.medicalInfo?.pastSurgicalHistory || '');
  const [currentMeds, setCurrentMeds] = useState(patient.medicalInfo?.currentMedications || '');
  const [familyHistory, setFamilyHistory] = useState(patient.medicalInfo?.familyHistory || '');
  const [smoking, setSmoking] = useState(patient.medicalInfo?.lifestyle?.smoking || 'No');
  const [alcohol, setAlcohol] = useState(patient.medicalInfo?.lifestyle?.alcohol || 'No');
  const [tobacco, setTobacco] = useState(patient.medicalInfo?.lifestyle?.tobacco || 'No');
  const [pregnancy, setPregnancy] = useState(patient.medicalInfo?.lifestyle?.pregnancyStatus || 'No');

  const handleSaveMedicalProfile = () => {
    const updatedPatient: PatientRecord = {
      ...patient,
      medicalInfo: {
        allergies: String(allergiesInput || '').split(',').map(s => String(s || '').trim()).filter(Boolean),
        chronicDiseases: String(chronicInput || '').split(',').map(s => String(s || '').trim()).filter(Boolean),
        pastMedicalHistory: medHistory,
        pastSurgicalHistory: surgHistory,
        currentMedications: currentMeds,
        familyHistory: familyHistory,
        lifestyle: {
          smoking: smoking as 'Yes' | 'No',
          alcohol: alcohol as 'Yes' | 'No',
          tobacco: tobacco as 'Yes' | 'No',
          pregnancyStatus: pregnancy as 'Yes' | 'No' | 'Not Applicable'
        }
      }
    };
    dbService.updatePatient(updatedPatient);
    onUpdate(updatedPatient);
    logAction('PATIENT_UPDATE', 'Patient', `Saved comprehensive medical details for ${patient.name}`, patient.id);
    showToast('Medical Profile Saved', 'success', 'Allergies and chronic disease metrics updated.');
  };

  // Export clinical record RBAC
  const handleExportClinicalRecord = () => {
    if (!['Admin', 'Clinic Owner', 'Doctor'].includes(user?.role || '')) {
      showToast('Action Restrained', 'error', 'Your current role does not have authorization to export Patient Clinical Data files.');
      return;
    }
    
    // Simulating downloadable JSON text export
    const contentStr = JSON.stringify(patient, null, 2);
    const dataBlob = new Blob([contentStr], { type: 'application/json' });
    const dummyUrl = window.URL.createObjectURL(dataBlob);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.href = dummyUrl;
    downloadAnchor.download = `ClinicalRecord_${patient.regNo}_${(patient.name || '').replace(/\s+/g, '_')}.json`;
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    document.body.removeChild(downloadAnchor);

    logAction('PATIENT_EXPORT', 'Patient', `Exported full clinical summary for patient ${patient.name} (${patient.regNo})`, patient.id);
    showToast('Export Initiated', 'success', `A secure medical export file was prepared for ${patient.name}.`);
  };

  // Filter timeline items
  const filteredTimeline = timelineItems.filter(item => {
    const matchesFilter = timelineFilter === 'all' || item.category === timelineFilter;
    const matchesSearch = timelineSearch === '' || 
      String(item.title || '').toLowerCase().includes(String(timelineSearch || '').toLowerCase()) || 
      String(item.details || '').toLowerCase().includes(String(timelineSearch || '').toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-6 font-sans">
      
      {/* Upper header back link and actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-xs font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300 transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" /> Return to Patient Index
        </button>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleExportClinicalRecord}
            className="px-3.5 py-1.5 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors"
          >
            <Download className="h-3.5 w-3.5" /> Secure HIPAA Export (.JSON)
          </button>
          <div className="text-[11px] font-mono text-slate-400 self-center dark:text-slate-500">
            Reg: <span className="font-bold text-slate-700 dark:text-slate-200">{patient.regNo}</span>
          </div>
        </div>
      </div>

      {/* Main Profile Header Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Card: Essential Patient Card */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm p-6 space-y-6">
          <div className="flex items-center gap-4">
            <img
              src={patient.photoUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200'}
              alt={patient.name}
              className="h-16 w-16 rounded-full border-2 border-brand-50 object-cover"
            />
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-lg leading-6">{patient.name}</h3>
              <div className="flex items-center gap-2 mt-1.5">
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono uppercase ${
                  patient.status === 'Active' ? 'bg-success-50 dark:bg-success-950 text-success-700 dark:text-success-400' :
                  patient.status === 'Blocked' ? 'bg-danger-50 dark:bg-danger-950 text-danger-700 dark:text-danger-400' :
                  'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                }`}>
                  {patient.status || 'Active'}
                </span>
                <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500">{patient.gender}, {patient.age}y</span>
              </div>
            </div>
          </div>

          {/* Quick Stats: Balance & Insurance */}
          <div className="grid grid-cols-2 gap-3 bg-slate-50 dark:bg-slate-950 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800">
            <div>
              <span className="text-[10px] uppercase font-mono text-slate-400 dark:text-slate-500 block">Clinic Balance</span>
              <span className="text-sm font-bold text-slate-800 dark:text-slate-100 font-sans mt-0.5 block">
                ₹{(patient.outstandingBalance || 0).toLocaleString('en-IN')}
              </span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-mono text-slate-400 dark:text-slate-500 block">Insurance</span>
              <span className="text-sm font-bold text-slate-800 dark:text-slate-100 font-sans mt-0.5 block">
                {patient.hasInsurance === 'Yes' ? 'Policy Active' : 'Self Pay'}
              </span>
            </div>
          </div>

          {/* Contact Details */}
          <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs">
            <h4 className="font-mono font-bold text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-widest">
              Contact Elements
            </h4>
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <Phone className="h-3.5 w-3.5 text-brand-500 flex-shrink-0" />
              <span className="font-mono">{patient.phone}</span>
            </div>
            {patient.alternatePhone && (
              <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 pl-5">
                <span className="font-mono text-[11px]">Alt: {patient.alternatePhone}</span>
              </div>
            )}
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <Mail className="h-3.5 w-3.5 text-brand-500 flex-shrink-0" />
              <span className="truncate">{patient.email}</span>
            </div>
            {patient.address && (
              <div className="flex items-start gap-2 text-slate-600 dark:text-slate-300">
                <MapPin className="h-3.5 w-3.5 text-brand-500 mt-0.5 flex-shrink-0" />
                <span>
                  {patient.address}, {patient.area}, {patient.city} - {patient.pinCode}, {patient.state}
                </span>
              </div>
            )}
            {patient.emergencyContact?.name && (
              <div className="pt-3 border-t border-dashed border-slate-150 dark:border-slate-850">
                <span className="text-[9px] uppercase font-mono text-slate-400 block mb-1">Emergency Alert Contact</span>
                <p className="font-semibold text-slate-800 dark:text-slate-200">
                  {patient.emergencyContact.name} ({patient.emergencyContact.relationship})
                </p>
                <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {patient.emergencyContact.phone}
                </p>
              </div>
            )}
          </div>

          {/* Tags */}
          <div className="space-y-2 pt-4 border-t border-slate-100 dark:border-slate-800">
            <h4 className="font-mono font-bold text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-widest">
              Patient Classifications
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {patient.tags && patient.tags.length > 0 ? (
                patient.tags.map(tag => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 rounded-lg text-[10px] font-semibold bg-brand-50/50 dark:bg-brand-950/30 text-brand-600 dark:text-brand-400 border border-brand-100/50 dark:border-brand-900/20"
                  >
                    #{tag}
                  </span>
                ))
              ) : (
                <span className="text-[11px] text-slate-400 dark:text-slate-500">No tags active</span>
              )}
            </div>
          </div>
        </div>

        {/* Right Cards: Clinical Highlights and Alerts */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Medical Alerts Panel */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-danger-100 dark:border-danger-950/30 p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2 text-danger-600 dark:text-danger-400">
              <ShieldAlert className="h-5 w-5" />
              <h4 className="font-bold text-sm">Critical Clinical Alerts</h4>
            </div>

            {alerts.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {alerts.map((alert, idx) => (
                  <span
                    key={idx}
                    className="flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-medium bg-danger-50 dark:bg-danger-950/40 text-danger-700 dark:text-danger-400 border border-danger-200 dark:border-danger-900/30"
                  >
                    {alert}
                    <button
                      onClick={() => handleRemoveAlert(alert)}
                      className="p-0.5 hover:bg-danger-100 dark:hover:bg-danger-900 rounded text-danger-500 cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-slate-500 dark:text-slate-400 text-xs">No active life-threatening drug/clinical allergies entered.</p>
            )}

            {/* Quick Add Alert */}
            <form onSubmit={handleAddAlert} className="flex gap-2 max-w-md pt-1">
              <input
                type="text"
                placeholder="e.g. Latex Allergy / Severe Penicillin Anaphylaxis"
                value={newAlert}
                onChange={(e) => setNewAlert(e.target.value)}
                className="flex-grow px-5 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 text-xs outline-none focus:ring-1 focus:ring-danger-500"
              />
              <button
                type="submit"
                className="px-5 py-2.5 bg-danger-600 hover:bg-danger-700 text-white rounded-xl text-xs font-semibold cursor-pointer flex items-center gap-1 shadow-sm"
              >
                <Plus className="h-3.5 w-3.5" /> Tag Alert
              </button>
            </form>
          </div>

          {/* Quick Metrics Panels */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Height', val: patient.height ? `${patient.height} cm` : 'Not recorded', icon: Activity, color: 'text-brand-500' },
              { label: 'Weight', val: patient.weight ? `${patient.weight} kg` : 'Not recorded', icon: Activity, color: 'text-success-500' },
              { label: 'Blood Group', val: patient.bloodGroup || 'O+', icon: Heart, color: 'text-danger-500' },
              { label: 'Registered On', val: new Date(patient.createdAt).toLocaleDateString('en-IN'), icon: Calendar, color: 'text-warning-500' }
            ].map((item, i) => {
              const Icon = item.icon;
              return (
                <div key={i} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-4 shadow-sm flex items-center gap-3">
                  <div className={`p-2 rounded-xl bg-slate-50 dark:bg-slate-950 ${item.color}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-mono block">{item.label}</span>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-100 mt-0.5 block">{item.val}</span>
                  </div>
                </div>
              );
            })}
          </div>

        </div>

      </div>

      {/* Navigation Sub-Tabs bar */}
      <div className="flex border-b border-slate-150 dark:border-slate-800 overflow-x-auto gap-1">
        {[
          { id: 'timeline' as const, label: '360° Care Timeline', icon: ClipboardList },
          { id: 'medical' as const, label: 'Medical Information', icon: Stethoscope },
          { id: 'specialty' as const, label: 'Specialty Modularity', icon: Activity },
          { id: 'documents' as const, label: 'Clinical Documents', icon: FileText },
          { id: 'ai_assist' as const, label: 'AI Ready Assist', icon: Sparkles }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id)}
              className={`flex items-center gap-1.5 px-5 py-2.5.5 border-b-2 text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                isActive 
                  ? 'border-slate-900 dark:border-white text-slate-900 dark:text-white dark:border-brand-400 font-bold' 
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700'
              }`}
            >
              <Icon className="h-4 w-4" /> {tab.label}
            </button>
          );
        })}
      </div>

      {/* Dynamic Sub-Tab contents */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-6 min-h-[350px]">
        
        {/* Timeline tab */}
        {activeSubTab === 'timeline' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white text-sm">Unified Chronological Clinical Ledger</h4>
                <p className="text-[11px] text-slate-400 dark:text-slate-500">Every recorded transaction, diagnosis, script, lab, and claim synchronized dynamically</p>
              </div>

              {/* Timeline controls */}
              <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                <input
                  type="text"
                  placeholder="Filter timeline items..."
                  value={timelineSearch}
                  onChange={(e) => setTimelineSearch(e.target.value)}
                  className="px-5 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 text-xs outline-none"
                />
                <select
                  value={timelineFilter}
                  onChange={(e) => setTimelineFilter(e.target.value)}
                  className="px-5 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 text-xs outline-none font-sans"
                >
                  <option value="all">All Records</option>
                  <option value="appointment">Appointments</option>
                  <option value="prescription">Prescriptions</option>
                  <option value="lab">Lab Reports</option>
                  <option value="invoice">Invoices</option>
                  <option value="claim">Insurance Claims</option>
                  <option value="followup">Follow-ups</option>
                </select>
              </div>
            </div>

            {/* Vertical timeline stack */}
            {filteredTimeline.length > 0 ? (
              <div className="relative border-l-2 border-slate-100 dark:border-slate-850 ml-3.5 pl-6 space-y-6 py-2 font-sans">
                {filteredTimeline.map((item, idx) => (
                  <div key={idx} className="relative">
                    {/* Circle bullet */}
                    <div className="absolute -left-[31px] top-0.5 bg-white dark:bg-slate-900 border-2 border-brand-600 h-3.5 w-3.5 rounded-full z-10" />
                    
                    <div className="space-y-1">
                      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-1">
                        <h5 className="font-bold text-xs text-slate-800 dark:text-slate-200">{item.title}</h5>
                        <div className="text-[10px] text-slate-400 font-mono">
                          {new Date(item.date).toLocaleDateString('en-IN')} {item.time ? `• ${item.time}` : ''}
                        </div>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 font-sans">{item.details}</p>
                      <div className="pt-1.5">
                        <span className={`px-2 py-0.5 rounded-lg text-[9px] font-mono font-bold uppercase ${item.badgeColor}`}>
                          {item.category}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-12 text-center text-slate-400 dark:text-slate-500 font-mono text-xs">
                No matching clinical transactions in patient's timeline history.
              </div>
            )}
          </div>
        )}

        {/* Medical info tab */}
        {activeSubTab === 'medical' && (
          <div className="space-y-6 animate-fade-in font-sans">
            <div>
              <h4 className="font-bold text-slate-900 dark:text-white text-sm">Chronic & Anamnesis Profile</h4>
              <p className="text-[11px] text-slate-400 dark:text-slate-500">Covers drug contraindications, family history, and lifestyle metrics</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Form entries */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Allergies (comma separated)
                  </label>
                  <input
                    type="text"
                    value={allergiesInput}
                    onChange={(e) => setAllergiesInput(e.target.value)}
                    placeholder="e.g. Sulfa, Shellfish, Penicillin"
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 text-xs focus:ring-1 focus:ring-brand-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Chronic Diseases (comma separated)
                  </label>
                  <input
                    type="text"
                    value={chronicInput}
                    onChange={(e) => setChronicInput(e.target.value)}
                    placeholder="e.g. Type 2 Diabetes, Severe Asthmatic Bronchitis"
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 text-xs focus:ring-1 focus:ring-brand-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Current Medications
                  </label>
                  <textarea
                    rows={2}
                    value={currentMeds}
                    onChange={(e) => setCurrentMeds(e.target.value)}
                    placeholder="e.g. Metformin 500mg, Atorvastatin 20mg once daily at dinner"
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 text-xs focus:ring-1 focus:ring-brand-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Lifestyle Habits
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                    {['smoking', 'alcohol', 'tobacco'].map((habit) => {
                      const val = habit === 'smoking' ? smoking : habit === 'alcohol' ? alcohol : tobacco;
                      const setVal = habit === 'smoking' ? setSmoking : habit === 'alcohol' ? setAlcohol : setTobacco;
                      return (
                        <div key={habit} className="bg-slate-50 dark:bg-slate-950 p-2 border border-slate-100 dark:border-slate-850 rounded-xl text-center">
                          <span className="text-[10px] font-mono text-slate-400 capitalize block mb-1">{habit}</span>
                          <div className="flex justify-center gap-1.5">
                            {['Yes', 'No'].map(choice => (
                              <button
                                key={choice}
                                type="button"
                                onClick={() => setVal(choice as any)}
                                className={`px-2 py-0.5 rounded text-[9px] font-semibold transition-all cursor-pointer ${
                                  val === choice ? 'bg-brand-600 text-white' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500'
                                }`}
                              >
                                {choice}
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                    {patient.gender === 'Female' && (
                      <div className="bg-slate-50 dark:bg-slate-950 p-2 border border-slate-100 dark:border-slate-850 rounded-xl text-center">
                        <span className="text-[10px] font-mono text-slate-400 block mb-1">Pregnancy</span>
                        <div className="flex justify-center gap-1">
                          {['Yes', 'No'].map(choice => (
                            <button
                              key={choice}
                              type="button"
                              onClick={() => setPregnancy(choice as any)}
                              className={`px-2 py-0.5 rounded text-[9px] font-semibold transition-all cursor-pointer ${
                                pregnancy === choice ? 'bg-brand-600 text-white' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500'
                              }`}
                            >
                              {choice}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* History Text Areas */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Past Medical History
                  </label>
                  <textarea
                    rows={2}
                    value={medHistory}
                    onChange={(e) => setMedHistory(e.target.value)}
                    placeholder="e.g. Childhood asthma, hospitalized for dengue fever in 2021"
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 text-xs focus:ring-1 focus:ring-brand-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Past Surgical History
                  </label>
                  <textarea
                    rows={2}
                    value={surgHistory}
                    onChange={(e) => setSurgHistory(e.target.value)}
                    placeholder="e.g. Appendectomy at St. Joseph, coronary stent placement (2024)"
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 text-xs focus:ring-1 focus:ring-brand-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Family Hereditary History
                  </label>
                  <textarea
                    rows={2}
                    value={familyHistory}
                    onChange={(e) => setFamilyHistory(e.target.value)}
                    placeholder="e.g. Mother had hyperthyroidism, father died of myocardial infarction"
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 text-xs focus:ring-1 focus:ring-brand-500 outline-none"
                  />
                </div>
              </div>

            </div>

            {/* Save Medical Profile Action */}
            <div className="pt-4 border-t border-slate-150 dark:border-slate-800 flex justify-end">
              <button
                onClick={handleSaveMedicalProfile}
                className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold rounded-xl flex items-center gap-1 cursor-pointer transition-all shadow-md shadow-brand-500/10"
              >
                <Check className="h-4 w-4" /> Save Comprehensive Medical Profile
              </button>
            </div>
          </div>
        )}

        {/* Specialty Modularity tab */}
        {activeSubTab === 'specialty' && (
          <div className="space-y-6 animate-fade-in font-sans">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white text-sm">Clinic Specialty Views Modular Dock</h4>
                <p className="text-[11px] text-slate-400 dark:text-slate-500">Switch panels matching your active consultation focus</p>
              </div>

              {/* Switches the clinical practice panel */}
              <div className="flex gap-1.5 flex-wrap">
                {[
                  { id: 'GP', label: 'Gen Physician', icon: Stethoscope },
                  { id: 'Dental', label: 'Dental Clinic', icon: Heart },
                  { id: 'Physio', label: 'Physiotherapy', icon: Dumbbell },
                  { id: 'Labs', label: 'Labs / Pathology', icon: FlaskConical }
                ].map((pr) => {
                  const Icon = pr.icon;
                  const isActive = selectedPracticeType === pr.id;
                  return (
                    <button
                      key={pr.id}
                      onClick={() => setSelectedPracticeType(pr.id)}
                      className={`px-5 py-2.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                        isActive
                          ? 'bg-brand-600 text-white border-brand-600 shadow-sm'
                          : 'bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-850 hover:bg-slate-100'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" /> {pr.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dynamic display of specialty panel based on toggle */}
            <div className="p-5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-850 min-h-[250px]">
              
              {/* PRACTICE TYPE: GENERAL PHYSICIAN */}
              {selectedPracticeType === 'GP' && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-brand-600 dark:text-brand-400">
                    <Stethoscope className="h-4.5 w-4.5" />
                    <h5 className="font-bold text-xs uppercase tracking-wider font-mono">GP Vitals & Consultation Registry</h5>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-1">Blood Pressure</label>
                      <input
                        type="text"
                        value={bp}
                        onChange={(e) => setBp(e.target.value)}
                        placeholder="e.g. 120/80 mmHg"
                        className="w-full px-5 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-xs focus:ring-1 focus:ring-brand-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-1">Heart Pulse Rate (bpm)</label>
                      <input
                        type="text"
                        value={pulse}
                        onChange={(e) => setPulse(e.target.value)}
                        placeholder="e.g. 72"
                        className="w-full px-5 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-xs focus:ring-1 focus:ring-brand-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-1">Body Temp (°F)</label>
                      <input
                        type="text"
                        value={temp}
                        onChange={(e) => setTemp(e.target.value)}
                        placeholder="e.g. 98.6"
                        className="w-full px-5 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-xs focus:ring-1 focus:ring-brand-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-1">Oxygen Saturation SpO2 (%)</label>
                      <input
                        type="text"
                        value={spo2}
                        onChange={(e) => setSpo2(e.target.value)}
                        placeholder="e.g. 98%"
                        className="w-full px-5 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-xs focus:ring-1 focus:ring-brand-500 outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-1">Doctor's Clinical Notes</label>
                      <textarea
                        rows={3}
                        value={clinicalNotes}
                        onChange={(e) => setClinicalNotes(e.target.value)}
                        placeholder="Enter active clinical observation notes..."
                        className="w-full px-5 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-xs focus:ring-1 focus:ring-brand-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-1">Diagnosis & Medical Impression</label>
                      <textarea
                        rows={3}
                        value={gpDiagnosis}
                        onChange={(e) => setGpDiagnosis(e.target.value)}
                        placeholder="Enter final diagnosis code/summary..."
                        className="w-full px-5 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-xs focus:ring-1 focus:ring-brand-500 outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      onClick={handleSaveGPVitals}
                      className="premium-button btn-primary"
                    >
                      Commit Vitals & Diagnosis
                    </button>
                  </div>
                </div>
              )}

              {/* PRACTICE TYPE: DENTAL CLINIC */}
              {selectedPracticeType === 'Dental' && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-brand-600 dark:text-brand-400">
                    <Heart className="h-4.5 w-4.5" />
                    <h5 className="font-bold text-xs uppercase tracking-wider font-mono">Odontogram Interactive Dental Chart</h5>
                  </div>

                  {/* Dental chart teeth grid */}
                  <div className="space-y-4 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-850">
                    <div className="text-center font-semibold text-[10px] text-slate-400 uppercase font-mono tracking-wider mb-2">Maxillary Arch (Upper Teeth)</div>
                    <div className="flex justify-center flex-wrap gap-2">
                      {['18', '17', '16', '15', '14', '13', '12', '11', '21', '22', '23', '24', '25', '26', '27', '28'].map(tooth => {
                        const state = dentalChart[tooth] || { status: 'Healthy', notes: '' };
                        const isSelected = selectedTooth === tooth;
                        return (
                          <button
                            key={tooth}
                            type="button"
                            onClick={() => {
                              setSelectedTooth(tooth);
                              setToothStatus(state.status);
                              setToothNotes(state.notes);
                            }}
                            className={`h-9 w-9 rounded-lg flex flex-col justify-center items-center border font-mono text-[10px] font-bold cursor-pointer transition-all ${
                              isSelected 
                                ? 'bg-brand-600 text-white border-brand-600 scale-105 shadow-sm'
                                : state.status === 'Caries' ? 'bg-danger-50 border-danger-200 text-danger-700 hover:bg-danger-100' :
                                  state.status === 'Restored' ? 'bg-success-50 border-success-200 text-success-700 hover:bg-success-100' :
                                  state.status === 'Missing' ? 'bg-slate-100 border-slate-200 text-slate-400 hover:bg-slate-150' :
                                  'bg-slate-50 hover:bg-slate-100 text-slate-700'
                            }`}
                            title={`Tooth #${tooth}: ${state.status} ${state.notes}`}
                          >
                            <span>T{tooth}</span>
                            <span className="text-[7px] font-sans font-normal truncate max-w-full">
                              {(state.status || '').substring(0, 3)}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="border-t border-dashed border-slate-150 dark:border-slate-850 my-3" />

                    <div className="text-center font-semibold text-[10px] text-slate-400 uppercase font-mono tracking-wider mb-2">Mandibular Arch (Lower Teeth)</div>
                    <div className="flex justify-center flex-wrap gap-2">
                      {['48', '47', '46', '45', '44', '43', '42', '41', '31', '32', '33', '34', '35', '36', '37', '38'].map(tooth => {
                        const state = dentalChart[tooth] || { status: 'Healthy', notes: '' };
                        const isSelected = selectedTooth === tooth;
                        return (
                          <button
                            key={tooth}
                            type="button"
                            onClick={() => {
                              setSelectedTooth(tooth);
                              setToothStatus(state.status);
                              setToothNotes(state.notes);
                            }}
                            className={`h-9 w-9 rounded-lg flex flex-col justify-center items-center border font-mono text-[10px] font-bold cursor-pointer transition-all ${
                              isSelected 
                                ? 'bg-brand-600 text-white border-brand-600 scale-105 shadow-sm'
                                : state.status === 'Caries' ? 'bg-danger-50 border-danger-200 text-danger-700 hover:bg-danger-100' :
                                  state.status === 'Restored' ? 'bg-success-50 border-success-200 text-success-700 hover:bg-success-100' :
                                  state.status === 'Missing' ? 'bg-slate-100 border-slate-200 text-slate-400 hover:bg-slate-150' :
                                  'bg-slate-50 hover:bg-slate-100 text-slate-700'
                            }`}
                            title={`Tooth #${tooth}: ${state.status} ${state.notes}`}
                          >
                            <span>T{tooth}</span>
                            <span className="text-[7px] font-sans font-normal truncate max-w-full">
                              {(state.status || '').substring(0, 3)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Dental tooth details edit panel */}
                  {selectedTooth && (
                    <div className="p-4 premium-card grid grid-cols-1 sm:grid-cols-3 gap-6 items-end">
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-500 mb-1">Selected Tooth</label>
                        <div className="px-5 py-2.5 bg-slate-50 border rounded-xl font-mono text-xs font-bold text-slate-700">
                          Tooth Number #{selectedTooth}
                        </div>
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-500 mb-1">Clinical Status</label>
                        <select
                          value={toothStatus}
                          onChange={(e) => setToothStatus(e.target.value)}
                          className="w-full px-5 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-800 text-xs outline-none"
                        >
                          <option value="Healthy">Healthy</option>
                          <option value="Caries">Caries / Decay</option>
                          <option value="Restored">Restored Filling</option>
                          <option value="Missing">Missing / Extracted</option>
                          <option value="Crown">Crown / Prosthesis</option>
                          <option value="RCT">Root Canal Treated</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-500 mb-1">Observation / Material Notes</label>
                        <input
                          type="text"
                          value={toothNotes}
                          onChange={(e) => setToothNotes(e.target.value)}
                          placeholder="e.g. Glass ionomer filling required"
                          className="w-full px-5 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-800 text-xs outline-none"
                        />
                      </div>
                      <div className="sm:col-span-3 flex justify-end">
                        <button
                          type="button"
                          onClick={handleUpdateToothStatus}
                          className="premium-button btn-primary"
                        >
                          Update Odontogram Value
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Panoramic X-Ray upload mock placeholder */}
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase font-mono tracking-wider mb-1">Intraoral & Panoramic CBCT X-Rays</label>
                    <div className="flex gap-4">
                      <div className="h-16 w-24 bg-slate-100 rounded border border-dashed border-slate-300 flex items-center justify-center text-[10px] text-slate-400">
                        XRay_Dental_1.png
                      </div>
                      <div className="self-center">
                        <span className="text-[11px] text-slate-500 block">Panoramic Orthopantomogram (OPG) taken Jul 2026.</span>
                        <button className="text-[10px] text-brand-600 font-semibold cursor-pointer hover:underline mt-0.5 block">View high-resolution radiological file</button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* PRACTICE TYPE: PHYSIOTHERAPY */}
              {selectedPracticeType === 'Physio' && (
                <div className="space-y-4 font-sans">
                  <div className="flex items-center gap-2 text-brand-600 dark:text-brand-400">
                    <Dumbbell className="h-4.5 w-4.5" />
                    <h5 className="font-bold text-xs uppercase tracking-wider font-mono">Physiotherapy Exercise Plan & Range of Motion Tracker</h5>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-2 space-y-4">
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-500 mb-1">Assigned Rehabilitation Exercise Plan</label>
                        <textarea
                          rows={2}
                          value={exercisePlan}
                          onChange={(e) => setExercisePlan(e.target.value)}
                          placeholder="List physiotherapist prescribed exercises..."
                          className="w-full px-5 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-xs focus:ring-1 focus:ring-brand-500 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-500 mb-1">Active Session Therapist Notes</label>
                        <textarea
                          rows={2}
                          value={physioNotes}
                          onChange={(e) => setPhysioNotes(e.target.value)}
                          className="w-full px-5 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-xs focus:ring-1 focus:ring-brand-500 outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-4 bg-white dark:bg-slate-900 p-4 border border-slate-150 dark:border-slate-800 rounded-xl">
                      <div>
                        <span className="text-[10px] font-mono text-slate-400 block mb-1 uppercase tracking-wider">Functional Mobility Gain</span>
                        <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mt-1.5">
                          <div className="h-full bg-success-500 w-[75%]" />
                        </div>
                        <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 mt-1 block">75% Joint ROM Restored</span>
                      </div>

                      <div>
                        <label className="block text-[10px] font-semibold text-slate-500 mb-1">Therapeutic Progress Log</label>
                        <input
                          type="text"
                          value={physioProgress}
                          onChange={(e) => setPhysioProgress(e.target.value)}
                          placeholder="e.g. Abduction angle now 135 degrees"
                          className="w-full px-5 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 text-xs outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      onClick={handleSavePhysio}
                      className="premium-button btn-primary"
                    >
                      Commit Physiotherapy Progress Log
                    </button>
                  </div>
                </div>
              )}

              {/* PRACTICE TYPE: LABS & PATHOLOGY */}
              {selectedPracticeType === 'Labs' && (
                <div className="space-y-4 font-sans">
                  <div className="flex items-center gap-2 text-brand-600 dark:text-brand-400">
                    <FlaskConical className="h-4.5 w-4.5" />
                    <h5 className="font-bold text-xs uppercase tracking-wider font-mono">Pathology Lab Orders & Diagnostic Imaging Center</h5>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-500 mb-1">Pathology Specimen History</label>
                      <textarea
                        rows={3}
                        value={pathologySampleHistory}
                        onChange={(e) => setPathologySampleHistory(e.target.value)}
                        className="w-full px-5 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-xs focus:ring-1 focus:ring-brand-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-500 mb-1">Hematology / Bio-chemical Lab Reports</label>
                      <textarea
                        rows={3}
                        value={pathologyReports}
                        onChange={(e) => setPathologyReports(e.target.value)}
                        className="w-full px-5 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-xs focus:ring-1 focus:ring-brand-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-500 mb-1">Radiology / Imaging Scans reports</label>
                      <textarea
                        rows={3}
                        value={diagnosticImaging}
                        onChange={(e) => setDiagnosticImaging(e.target.value)}
                        className="w-full px-5 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-xs focus:ring-1 focus:ring-brand-500 outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      onClick={handleSavePathologyAndDiagnostics}
                      className="premium-button btn-primary"
                    >
                      Save Lab Specimens & Reports
                    </button>
                  </div>
                </div>
              )}

            </div>
          </div>
        )}

        {/* Clinical documents vault tab */}
        {activeSubTab === 'documents' && (
          <div className="space-y-6 animate-fade-in font-sans">
            <div>
              <h4 className="font-bold text-slate-900 dark:text-white text-sm">Secure Clinical Document Management Vault</h4>
              <p className="text-[11px] text-slate-400 dark:text-slate-500">HIPAA compliant scanning registry for storage, previews, and downloads</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Document upload form card */}
              <div className="bg-slate-50 dark:bg-slate-950 p-4 border border-slate-100 dark:border-slate-850 rounded-xl h-fit space-y-4">
                <h5 className="font-bold text-xs text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <Upload className="h-4 w-4 text-brand-600" /> Catalog Scanned File
                </h5>

                <form onSubmit={handleDocUpload} className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 mb-1">File Display Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. MRI_Brain_Scan_Report"
                      value={docNameInput}
                      onChange={(e) => setDocNameInput(e.target.value)}
                      className="w-full px-5 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-xs outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 mb-1">Category Folder</label>
                    <select
                      value={docTypeSelect}
                      onChange={(e) => setDocTypeSelect(e.target.value as PatientDocument['type'])}
                      className="w-full px-5 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-xs outline-none font-sans"
                    >
                      <option value="Lab Report">Lab Report</option>
                      <option value="Prescription">Prescription</option>
                      <option value="Scanned Report">Scanned Diagnostic Report</option>
                      <option value="Insurance Document">Insurance Document</option>
                      <option value="Invoice">Invoice</option>
                      <option value="Consent Form">Consent Form</option>
                      <option value="Image">Radiological Image</option>
                    </select>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="premium-button btn-primary"
                    >
                      Catalog to Clinical Vault
                    </button>
                  </div>
                </form>

                <div className="p-3 bg-white dark:bg-slate-900 border rounded-xl text-[10px] text-slate-400 font-mono text-center">
                  Drag and Drop simulation is active. Drop any file directly into the main grid.
                </div>
              </div>

              {/* Document list card */}
              <div className="md:col-span-2 space-y-3">
                {documents.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {documents.map((doc) => (
                      <div
                        key={doc.id}
                        className="p-3 border border-slate-150 dark:border-slate-850 hover:border-brand-300 dark:hover:border-brand-900 rounded-xl flex justify-between items-center bg-white dark:bg-slate-900 group shadow-sm transition-all"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="p-2 bg-brand-50 dark:bg-brand-950/40 text-brand-600 rounded-lg">
                            <FileText className="h-4.5 w-4.5" />
                          </div>
                          <div className="min-w-0">
                            <span className="font-semibold text-xs text-slate-800 dark:text-slate-200 block truncate" title={doc.name}>
                              {doc.name}
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono uppercase block mt-0.5">
                              {doc.type} • {doc.size}
                            </span>
                          </div>
                        </div>

                        <div className="flex gap-1">
                          <button
                            onClick={() => setPreviewDoc(doc)}
                            className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 rounded cursor-pointer"
                            title="Preview File"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          <a
                            href={`data:application/json,{"file":"${doc.name}"}`}
                            download={doc.name}
                            className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 rounded cursor-pointer"
                            title="Download File"
                          >
                            <Download className="h-3.5 w-3.5" />
                          </a>
                          <button
                            onClick={() => handleDocDelete(doc.id)}
                            className="p-1 hover:bg-danger-50 dark:hover:bg-danger-950/30 text-danger-500 rounded cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity"
                            title="Delete File"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-16 text-center text-slate-400 dark:text-slate-500 font-mono text-xs border border-dashed rounded-xl">
                    Clinical Document Vault is empty. Upload insurance, consents, or labs above.
                  </div>
                )}
              </div>

            </div>

            {/* Simulated file preview modal overlay */}
            {previewDoc && (
              <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
                <div className="bg-white dark:bg-slate-900 rounded-xl max-w-lg w-full border dark:border-slate-850 overflow-hidden font-sans">
                  <div className="flex justify-between items-center px-4 py-3 bg-slate-50 dark:bg-slate-950 border-b">
                    <span className="font-bold text-xs text-slate-800 dark:text-slate-200 font-mono uppercase">
                      Clinical Document Previewer
                    </span>
                    <button onClick={() => setPreviewDoc(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="p-6 text-center space-y-4">
                    <div className="p-4 bg-brand-50/50 rounded-full h-16 w-16 mx-auto flex items-center justify-center text-brand-600">
                      <FileText className="h-8 w-8" />
                    </div>
                    <div>
                      <h5 className="font-bold text-sm text-slate-800 dark:text-slate-100">{previewDoc.name}</h5>
                      <p className="text-[10px] text-slate-400 font-mono mt-1">
                        Category: {previewDoc.type} | Size: {previewDoc.size}
                      </p>
                    </div>
                    <div className="p-5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-dashed text-xs text-slate-500 leading-5">
                      <strong>Secure Preview Enabled:</strong> Simulated radiological / PDF rasterized layers load securely here in live contexts. The signature matches verification checksum <strong>SHA-256: 4e9a3...</strong>
                    </div>
                    <div className="flex justify-end gap-2 pt-2 border-t">
                      <button
                        onClick={() => setPreviewDoc(null)}
                        className="px-3.5 py-1.5 border text-xs font-semibold rounded-lg hover:bg-slate-50 text-slate-600 cursor-pointer"
                      >
                        Close
                      </button>
                      <a
                        href={`data:application/json,{"file":"${previewDoc.name}"}`}
                        download={previewDoc.name}
                        onClick={() => setPreviewDoc(null)}
                        className="px-3.5 py-1.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold rounded-lg cursor-pointer flex items-center gap-1.5"
                      >
                        <Download className="h-3.5 w-3.5" /> Download Scan File
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* AI ready assist tab */}
        {activeSubTab === 'ai_assist' && (
          <div className="space-y-6 animate-fade-in font-sans">
            <div className="flex items-center gap-2 text-brand-600 dark:text-brand-400">
              <Sparkles className="h-5 w-5 animate-pulse" />
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white text-sm">CareOS AI Co-Pilot Diagnostics (Simulator)</h4>
                <p className="text-[11px] text-slate-400 dark:text-slate-500 font-mono">Ready placeholder architecture matching standard server-side Gemini endpoints</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Box 1: AI patient summary */}
              <div className="p-5 bg-gradient-to-br from-brand-50 to-white dark:from-slate-950 dark:to-slate-900 border border-brand-100/50 dark:border-slate-800 rounded-xl shadow-sm space-y-3">
                <span className="text-[9px] uppercase font-mono font-bold tracking-widest text-brand-500 block">AI Patient Summary</span>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-5 font-sans">
                  "Patient <strong>{patient.name}</strong> is a {patient.age}-year-old {patient.gender} presenting with documented <strong>{patient.medicalInfo?.chronicDiseases.join(' and ') || 'no active chronic illnesses'}</strong>. Historical records show an appendectomy. Current pharmacotherapy includes <strong>{patient.medicalInfo?.currentMedications || 'none'}</strong>. General compliance appears moderate. Recommend cardiac/glucose panels regular monitoring."
                </p>
                <div className="p-2.5 bg-brand-500/10 rounded-lg text-[10px] text-brand-700 dark:text-brand-400 flex items-center gap-2">
                  <Activity className="h-4 w-4 shrink-0" />
                  <span>Summary calculated from actual clinical fields</span>
                </div>
              </div>

              {/* Box 2: AI follow up suggestions */}
              <div className="p-5 bg-gradient-to-br from-success-50 to-white dark:from-slate-950 dark:to-slate-900 border border-success-100/50 dark:border-slate-800 rounded-xl shadow-sm space-y-3">
                <span className="text-[9px] uppercase font-mono font-bold tracking-widest text-success-500 block">AI Follow-up Suggestions</span>
                <ul className="text-xs text-slate-700 dark:text-slate-300 leading-5 font-sans space-y-2">
                  <li className="flex items-start gap-1.5">
                    <div className="h-1.5 w-1.5 rounded-full bg-success-500 mt-2 shrink-0" />
                    <span><strong>Day 7 Review:</strong> Verify Telmisartan 40mg tolerability and record home BP readings.</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <div className="h-1.5 w-1.5 rounded-full bg-success-500 mt-2 shrink-0" />
                    <span><strong>HbA1c Follow-up:</strong> Schedule repeat diagnostics in {patient.age > 50 ? '3 months' : '6 months'}.</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <div className="h-1.5 w-1.5 rounded-full bg-success-500 mt-2 shrink-0" />
                    <span><strong>Physiotherapy Session:</strong> Focus cervical retraction stretches twice weekly.</span>
                  </li>
                </ul>
                <div className="p-2 bg-success-500/10 rounded-lg text-[10px] text-success-700 dark:text-success-400 flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  <span>Adaptive schedules based on age/lifestyle</span>
                </div>
              </div>

              {/* Box 3: AI risk alerts */}
              <div className="p-5 bg-gradient-to-br from-danger-50 to-white dark:from-slate-950 dark:to-slate-900 border border-danger-100/50 dark:border-slate-800 rounded-xl shadow-sm space-y-3">
                <span className="text-[9px] uppercase font-mono font-bold tracking-widest text-danger-500 block">AI Risk Alerts</span>
                <div className="space-y-3 text-xs text-slate-700 dark:text-slate-300">
                  {patient.medicalAlerts && patient.medicalAlerts.length > 0 ? (
                    <div className="p-2.5 bg-danger-50 border border-danger-100 rounded-xl flex gap-2">
                      <AlertCircle className="h-4 w-4 text-danger-600 shrink-0 mt-0.5" />
                      <p className="text-[11px] text-danger-800 leading-4">
                        <strong>Contraindication Alert:</strong> Avoid administering {patient.medicalAlerts.join(' or ')} as recorded in primary allergy profile.
                      </p>
                    </div>
                  ) : null}
                  <div className="p-2.5 bg-warning-50 dark:bg-slate-950 border border-warning-100 dark:border-slate-800 rounded-xl flex gap-2">
                    <AlertCircle className="h-4 w-4 text-warning-600 shrink-0 mt-0.5" />
                    <p className="text-[11px] text-warning-800 dark:text-warning-400 leading-4">
                      <strong>Age Risk Alert:</strong> Over {patient.age >= 60 ? '60y' : '40y'} age bracket. Screen annually for bone mineral density (BMD) and arterial stiffness.
                    </p>
                  </div>
                </div>
              </div>

            </div>

            {/* Co-Pilot integration info */}
            <div className="p-4 bg-slate-50 dark:bg-slate-950 border rounded-xl flex items-start gap-3">
              <Sparkles className="h-5 w-5 text-brand-600 shrink-0" />
              <p className="text-xs text-slate-500 leading-5">
                <strong>Gemini integration ready:</strong> To activate real AI summaries, pass the above clinical parameters into the server-side <code>/api/ai-summary</code> route connected to <code>process.env.GEMINI_API_KEY</code>. No sensitive data is exposed client-side.
              </p>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
