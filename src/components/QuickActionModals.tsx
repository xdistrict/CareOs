/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, UserPlus, Calendar, CreditCard, Clipboard, FlaskConical, ShieldAlert, Check } from 'lucide-react';
import { motion } from 'motion/react';
import { dbService } from '../lib/dbService';
import { useToast } from '../contexts/ToastContext';
import { useAuth } from '../contexts/AuthContext';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'patient' | 'appointment' | 'invoice' | 'prescription' | 'lab' | 'claim';
}

export default function QuickActionModals({ isOpen, onClose, type }: ModalProps) {
  const { showToast } = useToast();
  const { logAction } = useAuth();
  
  // Local list of patients for selection
  const [patientsList, setPatientsList] = useState<any[]>([]);

  useEffect(() => {
    if (isOpen) {
      const pats = dbService.getPatients();
      setPatientsList(pats);
      
      const preId = localStorage.getItem('careos-quick-action-patient-id');
      const preName = localStorage.getItem('careos-quick-action-patient-name');
      const preSlot = localStorage.getItem('careos-quick-action-time-slot');
      
      if (preId) {
        setPatientId(preId);
        const found = pats.find(p => p.id === preId);
        if (found) {
          setPatientName(found.name);
        }
        localStorage.removeItem('careos-quick-action-patient-id');
      } else if (preName) {
        setPatientName(preName);
        localStorage.removeItem('careos-quick-action-patient-name');
      }

      if (preSlot) {
        setAptTime(preSlot);
        localStorage.removeItem('careos-quick-action-time-slot');
      }
    }
  }, [isOpen]);

  // Form states
  const [patientName, setPatientName] = useState('');
  const [patientId, setPatientId] = useState('');
  const [patientAge, setPatientAge] = useState('');
  const [patientGender, setPatientGender] = useState('Male');
  const [patientPhone, setPatientPhone] = useState('');
  const [patientEmail, setPatientEmail] = useState('');

  const [docName, setDocName] = useState('Dr. Alexander Mercer');
  const [docSpecialty, setDocSpecialty] = useState('Cardiology');
  const [aptTime, setAptTime] = useState('10:00 AM');
  const [aptDate, setAptDate] = useState(new Date().toISOString().split('T')[0]);
  const [aptStatus, setAptStatus] = useState<'checked_in' | 'waiting' | 'scheduled'>('scheduled');

  const [invoiceAmount, setInvoiceAmount] = useState('');
  const [invoiceStatus, setInvoiceStatus] = useState<'paid' | 'pending' | 'unpaid'>('pending');

  const [prescriptionMeds, setPrescriptionMeds] = useState('');

  const [labTestName, setLabTestName] = useState('Complete Blood Count');
  const [labPriority, setLabPriority] = useState<'urgent' | 'routine'>('routine');

  const [claimProvider, setClaimProvider] = useState('Star Health Insurance');
  const [claimAmount, setClaimAmount] = useState('');

  if (!isOpen) return null;

  // Reset form helper
  const resetForm = () => {
    setPatientName('');
    setPatientId('');
    setPatientAge('');
    setPatientGender('Male');
    setPatientPhone('');
    setPatientEmail('');
    setInvoiceAmount('');
    setInvoiceStatus('pending');
    setPrescriptionMeds('');
    setLabTestName('Complete Blood Count');
    setLabPriority('routine');
    setClaimAmount('');
    setClaimProvider('Star Health Insurance');
  };

  const handlePatientSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName || !patientAge || !patientPhone) {
      showToast('Error', 'error', 'Please fill in Name, Age, and Phone fields.');
      return;
    }

    const ageNum = parseInt(patientAge);
    if (isNaN(ageNum)) {
      showToast('Error', 'error', 'Age must be a valid number.');
      return;
    }

    const newPat = dbService.addPatient({
      name: patientName,
      age: ageNum,
      gender: patientGender,
      phone: patientPhone,
      email: patientEmail || `${String(patientName || '').toLowerCase().replace(/\s+/g, '')}@example.com`,
    });

    logAction('PATIENT_CREATE', 'Patient', `Added patient ${newPat.name} (Reg: ${newPat.regNo})`, newPat.id);
    showToast('Success', 'success', `Patient "${newPat.name}" registered securely under Registration: ${newPat.regNo}`);
    resetForm();
    onClose();
  };

  const handleAppointmentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    let targetName = patientName;
    let targetId = patientId;

    if (patientId) {
      const found = patientsList.find(p => p.id === patientId);
      if (found) {
        targetName = found.name;
      }
    } else if (!patientName) {
      showToast('Error', 'error', 'Please select a registered patient or enter a temporary name.');
      return;
    }

    const newApt = dbService.addAppointment({
      patientId: targetId || 'temp-id',
      patientName: targetName,
      doctorName: docName,
      specialty: docSpecialty,
      time: aptTime,
      date: aptDate,
      status: aptStatus === 'checked_in' ? 'In Progress' : 'Scheduled',
    });

    logAction('APPOINTMENT_CREATE', 'Appointment', `Booked appointment for ${newApt.patientName} with ${newApt.doctorName}`, newApt.id);
    showToast('Success', 'success', `Appointment booked for ${newApt.patientName} on ${newApt.date} at ${newApt.time}.`);
    resetForm();
    onClose();
  };

  const handleInvoiceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    let targetName = patientName;
    if (patientId) {
      const found = patientsList.find(p => p.id === patientId);
      if (found) targetName = found.name;
    } else if (!patientName) {
      showToast('Error', 'error', 'Please select or enter patient name.');
      return;
    }

    const amt = parseFloat(invoiceAmount);
    if (isNaN(amt) || amt <= 0) {
      showToast('Error', 'error', 'Please enter a valid invoice amount.');
      return;
    }

    const newInv = dbService.addInvoice({
      patientId: patientId || 'temp-id',
      patientName: targetName,
      amount: amt,
      status: invoiceStatus === 'paid' ? 'Paid' : 'Unpaid',
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      items: [{ name: 'General Medical Fee', quantity: 1, price: amt }]
    });

    logAction('INVOICE_CREATE', 'Invoice', `Created invoice ${newInv.id} of ₹${newInv.amount} for ${newInv.patientName}`, newInv.id);
    showToast('Success', 'success', `Invoice "${newInv.id}" generated for ₹${newInv.amount.toLocaleString('en-IN')}`);
    resetForm();
    onClose();
  };

  const handlePrescriptionSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let targetName = patientName;
    if (patientId) {
      const found = patientsList.find(p => p.id === patientId);
      if (found) targetName = found.name;
    } else if (!patientName) {
      showToast('Error', 'error', 'Please select or enter patient name.');
      return;
    }

    if (!prescriptionMeds) {
      showToast('Error', 'error', 'Please enter medication details.');
      return;
    }

    const newRx = dbService.addPrescription({
      patientId: patientId || 'temp-id',
      patientName: targetName,
      doctorName: docName,
      medications: [
        {
          name: prescriptionMeds || 'Prescribed Medication',
          dosage: 'As Directed',
          frequency: 'Once Daily',
          duration: '5 Days',
          instructions: 'Take after meals'
        }
      ],
    });

    logAction('PRESCRIPTION_CREATE', 'Prescription', `Prescribed medications to ${newRx.patientName}`, newRx.id);
    showToast('Success', 'success', `Prescription ${newRx.id} generated and signed digitally by ${newRx.doctorName}.`);
    resetForm();
    onClose();
  };

  const handleLabSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let targetName = patientName;
    if (patientId) {
      const found = patientsList.find(p => p.id === patientId);
      if (found) targetName = found.name;
    } else if (!patientName) {
      showToast('Error', 'error', 'Please select or enter patient name.');
      return;
    }

    if (!labTestName) {
      showToast('Error', 'error', 'Please enter or select a test name.');
      return;
    }

    const newRep = dbService.addLabReport({
      patientId: patientId || 'temp-id',
      patientName: targetName,
      doctorName: docName,
      testName: labTestName,
      category: 'Diagnostics',
      type: 'Pathology',
      status: 'Scheduled',
      priority: (labPriority === 'urgent' ? 'Urgent' : 'Routine'),
    });

    logAction('LAB_REPORT_CREATE', 'LabReport', `Ordered test ${newRep.testName} for ${newRep.patientName}`, newRep.id);
    showToast('Success', 'success', `Diagnostics lab order added for "${newRep.testName}" (${newRep.priority}).`);
    resetForm();
    onClose();
  };

  const handleClaimSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let targetName = patientName;
    if (patientId) {
      const found = patientsList.find(p => p.id === patientId);
      if (found) targetName = found.name;
    } else if (!patientName) {
      showToast('Error', 'error', 'Please select or enter patient name.');
      return;
    }

    const amt = parseFloat(claimAmount);
    if (isNaN(amt) || amt <= 0) {
      showToast('Error', 'error', 'Please enter a valid claim amount.');
      return;
    }

    const newClaim = dbService.addClaim({
      patientId: patientId || 'temp-id',
      patientName: targetName,
      invoiceNumber: 'INV-2026-001',
      provider: claimProvider,
      amount: amt,
      status: 'Submitted',
    });

    logAction('CLAIM_SUBMIT', 'InsuranceClaim', `Submitted claim ${newClaim.id} of ₹${newClaim.amount} to ${newClaim.provider}`, newClaim.id);
    showToast('Success', 'success', `Insurance claim submitted to ${newClaim.provider} for ₹${newClaim.amount.toLocaleString('en-IN')}.`);
    resetForm();
    onClose();
  };

  // Select doctor change handler
  const handleDocChange = (name: string) => {
    setDocName(name);
    if (name === 'Dr. Alexander Mercer') {
      setDocSpecialty('Cardiology');
    } else if (name === 'Dr. Sarah Jenkins') {
      setDocSpecialty('Neurology');
    } else {
      setDocSpecialty('General Practice');
    }
  };

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        resetForm();
        onClose();
      } else if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        // Find the active modal's form and submit
        const activeForm = document.querySelector('div.fixed form');
        if (activeForm) {
          (activeForm as HTMLFormElement).requestSubmit();
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, type, patientName, patientAge, patientGender, patientPhone, patientEmail, docName, docSpecialty, aptTime, aptDate, aptStatus, invoiceAmount, invoiceStatus, prescriptionMeds, labTestName, labPriority, claimProvider, claimAmount, onClose]);

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="premium-card w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex items-center gap-2.5">
            {type === 'patient' && (
              <>
                <UserPlus className="h-5 w-5 text-brand-600" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white font-sans">Register New Patient</h3>
              </>
            )}
            {type === 'appointment' && (
              <>
                <Calendar className="h-5 w-5 text-success-600" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white font-sans">Book Clinic Appointment</h3>
              </>
            )}
            {type === 'invoice' && (
              <>
                <CreditCard className="h-5 w-5 text-accent-600" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white font-sans">Create Billing Invoice</h3>
              </>
            )}
            {type === 'prescription' && (
              <>
                <Clipboard className="h-5 w-5 text-violet-600" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white font-sans">Write Digital Prescription</h3>
              </>
            )}
            {type === 'lab' && (
              <>
                <FlaskConical className="h-5 w-5 text-warning-600" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white font-sans">Order Diagnostic Lab Test</h3>
              </>
            )}
            {type === 'claim' && (
              <>
                <ShieldAlert className="h-5 w-5 text-danger-600" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white font-sans">Submit Insurance Claim</h3>
              </>
            )}
          </div>
          <button
            onClick={() => { resetForm(); onClose(); }}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-850 transition-colors"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Modal Form */}
        <div className="flex-grow overflow-y-auto p-6">
          
          {/* 1. NEW PATIENT */}
          {type === 'patient' && (
            <form onSubmit={handlePatientSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Full Name *</label>
                <input
                  type="text"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder="e.g. Johnathan Doe"
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-850 dark:text-slate-100 focus:outline-none focus:border-brand-500"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Age *</label>
                  <input
                    type="number"
                    value={patientAge}
                    onChange={(e) => setPatientAge(e.target.value)}
                    placeholder="e.g. 35"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-850 dark:text-slate-100 focus:outline-none focus:border-brand-500"
                    required
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Gender</label>
                  <select
                    value={patientGender}
                    onChange={(e) => setPatientGender(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-850 dark:text-slate-100 focus:outline-none"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Phone Number *</label>
                <input
                  type="text"
                  value={patientPhone}
                  onChange={(e) => setPatientPhone(e.target.value)}
                  placeholder="e.g. +91 98765 43210"
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-brand-500"
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Email Address</label>
                <input
                  type="email"
                  value={patientEmail}
                  onChange={(e) => setPatientEmail(e.target.value)}
                  placeholder="e.g. john.doe@gmail.com"
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-brand-500"
                />
              </div>

              <button
                type="submit"
                className="mt-2 w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs py-3 rounded-xl transition-all shadow-md shadow-brand-500/10 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Check className="h-4 w-4" />
                <span>Register Patient Record</span>
              </button>
            </form>
          )}

          {/* 2. BOOK APPOINTMENT */}
          {type === 'appointment' && (
            <form onSubmit={handleAppointmentSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Select Patient *</label>
                <select
                  value={patientId}
                  onChange={(e) => {
                    setPatientId(e.target.value);
                    if (e.target.value === '') setPatientName('');
                  }}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs"
                >
                  <option value="">-- Select Registered Patient --</option>
                  {patientsList.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({p.regNo})</option>
                  ))}
                </select>
              </div>

              <div className="text-xs text-slate-400 text-center font-sans -my-2">- OR -</div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Walk-In Patient Name (Unregistered)</label>
                <input
                  type="text"
                  value={patientName}
                  onChange={(e) => {
                    setPatientName(e.target.value);
                    setPatientId('');
                  }}
                  placeholder="Enter walk-in temporary name"
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Consulting Doctor</label>
                  <select
                    value={docName}
                    onChange={(e) => handleDocChange(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs"
                  >
                    <option value="Dr. Alexander Mercer">Dr. Alexander Mercer</option>
                    <option value="Dr. Sarah Jenkins">Dr. Sarah Jenkins</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Specialty Area</label>
                  <div className="px-3.5 py-2.5 bg-slate-100 dark:bg-slate-950 text-slate-500 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-850 select-none">
                    {docSpecialty}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Date</label>
                  <input
                    type="date"
                    value={aptDate}
                    onChange={(e) => setAptDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Appointment Slot Time</label>
                  <input
                    type="text"
                    value={aptTime}
                    onChange={(e) => setAptTime(e.target.value)}
                    placeholder="e.g. 10:15 AM"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Initial Reception Status</label>
                <select
                  value={aptStatus}
                  onChange={(e) => setAptStatus(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs"
                >
                  <option value="scheduled">Scheduled (Default Booking)</option>
                  <option value="waiting">In Waiting Lounge (Walk-In)</option>
                  <option value="checked_in">Checked In (Front Desk Cleared)</option>
                </select>
              </div>

              <button
                type="submit"
                className="mt-2 w-full bg-success-600 hover:bg-success-700 text-white font-semibold text-xs py-3 rounded-xl transition-all shadow-md shadow-success-500/10 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Check className="h-4 w-4" />
                <span>Confirm Booking Slot</span>
              </button>
            </form>
          )}

          {/* 3. CREATE INVOICE */}
          {type === 'invoice' && (
            <form onSubmit={handleInvoiceSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Select Patient *</label>
                <select
                  value={patientId}
                  onChange={(e) => {
                    setPatientId(e.target.value);
                    if (e.target.value) {
                      const found = patientsList.find(p => p.id === e.target.value);
                      if (found) setPatientName(found.name);
                    }
                  }}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs"
                >
                  <option value="">-- Select Patient --</option>
                  {patientsList.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({p.regNo})</option>
                  ))}
                </select>
              </div>

              <div className="text-xs text-slate-400 text-center font-sans -my-2">- OR -</div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Patient Name (Temporary / Manual)</label>
                <input
                  type="text"
                  value={patientName}
                  onChange={(e) => {
                    setPatientName(e.target.value);
                    setPatientId('');
                  }}
                  placeholder="Enter patient full name"
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Billing Amount (₹ INR) *</label>
                  <input
                    type="number"
                    value={invoiceAmount}
                    onChange={(e) => setInvoiceAmount(e.target.value)}
                    placeholder="e.g. 1500"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-brand-500"
                    required
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Payment Status</label>
                  <select
                    value={invoiceStatus}
                    onChange={(e) => setInvoiceStatus(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs"
                  >
                    <option value="pending">Pending Settlement</option>
                    <option value="paid">Cleared / Cash Received</option>
                    <option value="unpaid">Outstanding Invoice</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="mt-2 w-full bg-accent-600 hover:bg-accent-700 text-white font-semibold text-xs py-3 rounded-xl transition-all shadow-md shadow-accent-500/10 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Check className="h-4 w-4" />
                <span>Finalize Invoice Details</span>
              </button>
            </form>
          )}

          {/* 4. CREATE PRESCRIPTION */}
          {type === 'prescription' && (
            <form onSubmit={handlePrescriptionSubmit} className="flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Patient *</label>
                  <select
                    value={patientId}
                    onChange={(e) => {
                      setPatientId(e.target.value);
                      if (e.target.value) {
                        const found = patientsList.find(p => p.id === e.target.value);
                        if (found) setPatientName(found.name);
                      }
                    }}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs"
                  >
                    <option value="">-- Select Patient --</option>
                    {patientsList.map(p => (
                      <option key={p.id} value={p.id}>{p.name} ({p.regNo})</option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Prescribing Doctor</label>
                  <select
                    value={docName}
                    onChange={(e) => handleDocChange(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs"
                  >
                    <option value="Dr. Alexander Mercer">Dr. Alexander Mercer</option>
                    <option value="Dr. Sarah Jenkins">Dr. Sarah Jenkins</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Or Enter Name Manually</label>
                <input
                  type="text"
                  value={patientName}
                  onChange={(e) => {
                    setPatientName(e.target.value);
                    setPatientId('');
                  }}
                  placeholder="Enter patient full name"
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Medications, Dose & Instructions *</label>
                <textarea
                  value={prescriptionMeds}
                  onChange={(e) => setPrescriptionMeds(e.target.value)}
                  placeholder="e.g. Paracetamol 650mg Tid x 5 days after food&#10;Amoxicillin 500mg Bid x 7 days"
                  rows={4}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-brand-500 font-mono"
                  required
                />
              </div>

              <button
                type="submit"
                className="mt-2 w-full bg-violet-600 hover:bg-violet-700 text-white font-semibold text-xs py-3 rounded-xl transition-all shadow-md shadow-violet-500/10 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Check className="h-4 w-4" />
                <span>Sign & Save Digital Rx</span>
              </button>
            </form>
          )}

          {/* 5. ADD LAB TEST */}
          {type === 'lab' && (
            <form onSubmit={handleLabSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Patient *</label>
                <select
                  value={patientId}
                  onChange={(e) => {
                    setPatientId(e.target.value);
                    if (e.target.value) {
                      const found = patientsList.find(p => p.id === e.target.value);
                      if (found) setPatientName(found.name);
                    }
                  }}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs"
                >
                  <option value="">-- Select Patient --</option>
                  {patientsList.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({p.regNo})</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Or Enter Name Manually</label>
                <input
                  type="text"
                  value={patientName}
                  onChange={(e) => {
                    setPatientName(e.target.value);
                    setPatientId('');
                  }}
                  placeholder="Enter patient full name"
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Select Test Type</label>
                  <select
                    value={labTestName}
                    onChange={(e) => setLabTestName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs"
                  >
                    <option value="Complete Blood Count">Complete Blood Count (CBC)</option>
                    <option value="Lipid Profile & HbA1c">Lipid Profile & HbA1c</option>
                    <option value="MRI Brain Contrast">MRI Brain Contrast</option>
                    <option value="Cardiac Troponin Assay">Cardiac Troponin Assay</option>
                    <option value="Thyroid Profile T3 T4 TSH">Thyroid Profile T3 T4 TSH</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Priority Tier</label>
                  <select
                    value={labPriority}
                    onChange={(e) => setLabPriority(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs"
                  >
                    <option value="routine">Routine Check</option>
                    <option value="urgent">Urgent STAT Order</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="mt-2 w-full bg-warning-600 hover:bg-warning-700 text-white font-semibold text-xs py-3 rounded-xl transition-all shadow-md shadow-warning-500/10 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Check className="h-4 w-4" />
                <span>Submit Lab Pathology Order</span>
              </button>
            </form>
          )}

          {/* 6. INSURANCE CLAIM */}
          {type === 'claim' && (
            <form onSubmit={handleClaimSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Select Patient *</label>
                <select
                  value={patientId}
                  onChange={(e) => {
                    setPatientId(e.target.value);
                    if (e.target.value) {
                      const found = patientsList.find(p => p.id === e.target.value);
                      if (found) setPatientName(found.name);
                    }
                  }}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs"
                >
                  <option value="">-- Select Patient --</option>
                  {patientsList.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({p.regNo})</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Or Enter Name Manually</label>
                <input
                  type="text"
                  value={patientName}
                  onChange={(e) => {
                    setPatientName(e.target.value);
                    setPatientId('');
                  }}
                  placeholder="Enter patient full name"
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Insurance Provider Panel</label>
                  <select
                    value={claimProvider}
                    onChange={(e) => setClaimProvider(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs"
                  >
                    <option value="Star Health Insurance">Star Health Insurance</option>
                    <option value="HDFC Ergo Health">HDFC Ergo Health</option>
                    <option value="ICICI Lombard">ICICI Lombard</option>
                    <option value="Max Bupa Insurance">Max Bupa Insurance</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Claim Amount (₹ INR) *</label>
                  <input
                    type="number"
                    value={claimAmount}
                    onChange={(e) => setClaimAmount(e.target.value)}
                    placeholder="e.g. 5400"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-brand-500"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="mt-2 w-full bg-danger-600 hover:bg-danger-700 text-white font-semibold text-xs py-3 rounded-xl transition-all shadow-md shadow-danger-500/10 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Check className="h-4 w-4" />
                <span>Submit Clearance Claim</span>
              </button>
            </form>
          )}

        </div>
      </motion.div>
    </motion.div>
  );
}
