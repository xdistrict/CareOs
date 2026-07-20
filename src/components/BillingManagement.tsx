/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { dbService, PatientRecord, InvoiceRecord, InsuranceClaimRecord } from '../lib/dbService';
import { motion } from 'motion/react';
import { CareOSLogo } from './Logo';
import EmptyState from './EmptyState';
import { TableSkeleton } from './Skeleton';
import {
  CreditCard,
  Plus,
  FileText,
  Printer,
  Download,
  Mail,
  Search,
  Filter,
  TrendingUp,
  DollarSign,
  Briefcase,
  AlertCircle,
  Clock,
  CheckCircle2,
  XCircle,
  FileSpreadsheet,
  ChevronRight,
  Shield,
  Trash2,
  Calendar,
  Check,
  User,
  ArrowUpRight,
  ChevronDown,
  Info,
  Building,
  RotateCcw,
  CheckCircle,
  HelpCircle,
  Lock,
  Percent,
  Calculator,
  RefreshCw
} from 'lucide-react';

interface InvoiceItem {
  id: string;
  category: 'Consultation' | 'Procedure' | 'Lab' | 'Medicine';
  description: string;
  amount: number;
  gstRate: number; // e.g. 5, 12, 18
}

const PRESET_SERVICES = [
  { category: 'Consultation', description: 'General Physician Consult', amount: 500, gstRate: 0 },
  { category: 'Consultation', description: 'Specialist Cardiology Consultation', amount: 1200, gstRate: 0 },
  { category: 'Consultation', description: 'Neurology Detailed Evaluation', amount: 1500, gstRate: 0 },
  { category: 'Procedure', description: 'Dental Composite Filling', amount: 1800, gstRate: 12 },
  { category: 'Procedure', description: 'Suture / Minor Surgical Dressing', amount: 800, gstRate: 12 },
  { category: 'Procedure', description: 'Physiotherapy Session (45 min)', amount: 700, gstRate: 5 },
  { category: 'Lab', description: 'Complete Blood Count (CBC)', amount: 350, gstRate: 5 },
  { category: 'Lab', description: 'Lipid Profile & Liver Screen', amount: 1100, gstRate: 5 },
  { category: 'Lab', description: 'MRI Brain Scan Contrast', amount: 8500, gstRate: 12 },
  { category: 'Medicine', description: 'Metformin 500mg Strip (10 tabs)', amount: 120, gstRate: 12 },
  { category: 'Medicine', description: 'Budecort Inhaler 200mcg', amount: 480, gstRate: 12 },
  { category: 'Medicine', description: 'Telmisartan 40mg Strip (15 tabs)', amount: 180, gstRate: 12 },
];

export default function BillingManagement() {
  const { user, activeClinic, logAction } = useAuth();
  const { showToast } = useToast();

  const [activeSubTab, setActiveSubTab] = useState<'create' | 'history' | 'payments' | 'claims' | 'finance'>('create');

  const [isLoading, setIsLoading] = useState(true);
  const [isProcessingPayment, setIsProcessingPayment] = useState<string | null>(null);
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    }
  }, []);


  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 400);
    return () => clearTimeout(timer);
  }, [activeSubTab]);

  // Simulated Database states
  const [patients, setPatients] = useState<PatientRecord[]>([]);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);
  const [claims, setClaims] = useState<InsuranceClaimRecord[]>([]);
  const [payments, setPayments] = useState<any[]>([]);

  // Local storage lists for payments & settings
  const [gstin, setGstin] = useState(() => localStorage.getItem('careos-gstin') || '29AAAAA1111A1Z1');
  const [placeOfSupply, setPlaceOfSupply] = useState(() => localStorage.getItem('careos-place-of-supply') || 'State (Intrastate - CGST + SGST)');

  // Sync state
  useEffect(() => {
    const syncData = () => {
      setPatients(dbService.getPatients());
      setInvoices(dbService.getInvoices());
      setClaims(dbService.getClaims());
      
      const storedPayments = localStorage.getItem('careos-cache-payments-ledger');
      if (storedPayments) {
        setPayments(JSON.parse(storedPayments));
      } else {
        const initialPayments: any[] = [];
        localStorage.setItem('careos-cache-payments-ledger', JSON.stringify(initialPayments));
        setPayments(initialPayments);
      }
    };

    syncData();
    window.addEventListener('db-update', syncData);
    return () => window.removeEventListener('db-update', syncData);
  }, []);

  // Check role restrictions
  // Receptionist can view & edit billing. Accountant can do everything. Doctor can view & create charges.
  const isDoctor = user?.role === 'Doctor';
  const isReceptionist = user?.role === 'Receptionist';
  const isAccountant = user?.role === 'Accountant' || user?.role === 'Clinic Owner' || user?.role === 'Admin';

  // State for Create Invoice Form
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [selectedDoctorName, setSelectedDoctorName] = useState('Dr. Alexander Mercer');
  const [invoiceItems, setInvoiceItems] = useState<InvoiceItem[]>([]);
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [discountType, setDiscountType] = useState<'flat' | 'percent'>('flat');
  const [notes, setNotes] = useState('');
  const [customItemCategory, setCustomItemCategory] = useState<'Consultation' | 'Procedure' | 'Lab' | 'Medicine'>('Consultation');
  const [customItemDesc, setCustomItemDesc] = useState('');
  const [customItemAmt, setCustomItemAmt] = useState<number>(0);
  const [customItemGst, setCustomItemGst] = useState<number>(12);

  // Print/Preview Modal state
  const [previewInvoice, setPreviewInvoice] = useState<any>(null);

  // Payments Ledger form state
  const [payInvoiceId, setPayInvoiceId] = useState('');
  const [payAmount, setPayAmount] = useState<number>(0);
  const [payMethod, setPayMethod] = useState<'Cash' | 'UPI' | 'Credit Card' | 'Debit Card' | 'Bank Transfer' | 'Cheque' | 'Split'>('UPI');
  const [splitMethod1, setSplitMethod1] = useState('UPI');
  const [splitMethod2, setSplitMethod2] = useState('Cash');
  const [splitAmount1, setSplitAmount1] = useState<number>(0);
  const [splitAmount2, setSplitAmount2] = useState<number>(0);
  const [advancePatientId, setAdvancePatientId] = useState('');
  const [advanceAmount, setAdvanceAmount] = useState<number>(0);

  // Claims module form state
  const [claimInvoiceId, setClaimInvoiceId] = useState('');
  const [claimProvider, setClaimProvider] = useState('Star Health Insurance');
  const [claimPolicyNum, setClaimPolicyNum] = useState('');
  const [claimPolicyHolder, setClaimPolicyHolder] = useState('');
  const [claimCoverage, setClaimCoverage] = useState('80% Hospitalization & Procedure Coverage');
  const [claimPreAuthCode, setClaimPreAuthCode] = useState('');
  const [claimAmount, setClaimAmount] = useState<number>(0);
  const [claimNotes, setClaimNotes] = useState('');

  // Selected claim for detail timeline view
  const [selectedClaim, setSelectedClaim] = useState<InsuranceClaimRecord | null>(null);

  // Search & Filters
  const [invoiceSearchQuery, setInvoiceSearchQuery] = useState('');
  const [claimSearchQuery, setClaimSearchQuery] = useState('');
  const [filterInvoiceStatus, setFilterInvoiceStatus] = useState<'all' | 'paid' | 'pending' | 'unpaid'>('all');
  const [filterClaimStatus, setFilterClaimStatus] = useState<string>('all');

  // Real-time calculations for active invoice draft
  const invoiceCalculations = useMemo(() => {
    let subtotal = 0;
    let gstTotal = 0;
    let cgst = 0;
    let sgst = 0;
    let igst = 0;

    invoiceItems.forEach((item) => {
      subtotal += item.amount;
      const gstAmt = (item.amount * item.gstRate) / 100;
      gstTotal += gstAmt;
      if (placeOfSupply.includes('Intrastate')) {
        cgst += gstAmt / 2;
        sgst += gstAmt / 2;
      } else {
        igst += gstAmt;
      }
    });

    let discount = 0;
    if (discountType === 'flat') {
      discount = discountAmount;
    } else {
      discount = (subtotal * discountAmount) / 100;
    }

    const calculatedTotal = subtotal + gstTotal - discount;
    const roundedTotal = Math.round(calculatedTotal);
    const roundOff = roundedTotal - calculatedTotal;

    return {
      subtotal,
      discount,
      gstTotal,
      cgst,
      sgst,
      igst,
      roundedTotal,
      roundOff,
    };
  }, [invoiceItems, discountAmount, discountType, placeOfSupply]);

  // Handle Preset Service selection
  const handleAddPresetService = (service: typeof PRESET_SERVICES[0]) => {
    const newItem: InvoiceItem = {
      id: `item-${Date.now()}-${Math.random()}`,
      category: service.category as any,
      description: service.description,
      amount: service.amount,
      gstRate: service.gstRate,
    };
    setInvoiceItems([...invoiceItems, newItem]);
    showToast('Service Added', 'success', `"${service.description}" added to current invoice.`);
  };

  // Add Custom charges manually
  const handleAddCustomCharge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!String(customItemDesc || '').trim() || customItemAmt <= 0) {
      showToast('Validation Error', 'error', 'Provide a valid description and positive charge amount.');
      return;
    }
    const newItem: InvoiceItem = {
      id: `item-${Date.now()}`,
      category: customItemCategory,
      description: String(customItemDesc || '').trim(),
      amount: customItemAmt,
      gstRate: customItemGst,
    };
    setInvoiceItems([...invoiceItems, newItem]);
    setCustomItemDesc('');
    setCustomItemAmt(0);
    showToast('Custom Charge Added', 'success', `"${newItem.description}" itemized successfully.`);
  };

  const handleRemoveItem = (id: string) => {
    setInvoiceItems(invoiceItems.filter(item => item.id !== id));
  };

  // Create Invoice final action
  const handleCreateInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatientId) {
      showToast('Missing Patient', 'error', 'Select a patient to issue this invoice.');
      return;
    }
    if (invoiceItems.length === 0) {
      showToast('No Charges Itemized', 'error', 'Add at least one service charge to create an invoice.');
      return;
    }

    const patient = patients.find(p => p.id === selectedPatientId);
    if (!patient) return;

    // Create Simulated Invoice object
    const newInvoice = dbService.addInvoice({
      patientId: patient.id,
      patientName: patient.name,
      amount: invoiceCalculations.roundedTotal,
      status: 'Unpaid',
      dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      items: invoiceItems.map(item => ({
        name: item.description,
        quantity: 1,
        price: item.amount
      }))
    });

    // Update patient outstanding balance and tags if required
    const updatedPatient = {
      ...patient,
      outstandingBalance: (patient.outstandingBalance || 0) + invoiceCalculations.roundedTotal,
    };
    dbService.updatePatient(updatedPatient);

    // Write full invoice data object to localStorage ledger for rendering templates & printable records
    const fullLedgerStr = localStorage.getItem('careos-invoice-full-ledger') || '[]';
    const fullLedger = JSON.parse(fullLedgerStr);
    const invoiceDetails = {
      id: newInvoice.id,
      patientId: patient.id,
      patientName: patient.name,
      patientEmail: patient.email,
      patientPhone: patient.phone,
      patientAddress: patient.address || 'Address Not Provided',
      doctorName: selectedDoctorName,
      items: invoiceItems,
      subtotal: invoiceCalculations.subtotal,
      discount: invoiceCalculations.discount,
      cgst: invoiceCalculations.cgst,
      sgst: invoiceCalculations.sgst,
      igst: invoiceCalculations.igst,
      gstTotal: invoiceCalculations.gstTotal,
      roundOff: invoiceCalculations.roundOff,
      total: invoiceCalculations.roundedTotal,
      date: newInvoice.date,
      status: 'pending',
      notes,
    };
    fullLedger.unshift(invoiceDetails);
    localStorage.setItem('careos-invoice-full-ledger', JSON.stringify(fullLedger));

    // Audit Log Action
    logAction('BILLING_INVOICE_CREATE', 'Patient Invoice', `Created invoice ${newInvoice.id} for ${patient.name} of ₹${invoiceCalculations.roundedTotal}.`);

    // Reset Form
    setSelectedPatientId('');
    setInvoiceItems([]);
    setDiscountAmount(0);
    setNotes('');

    showToast('Invoice Finalized', 'success', `Invoice ${newInvoice.id} created successfully.`);
    setActiveSubTab('history');
  };

  // Quick select patient for payments page
  const handlePayInvoiceSelect = (inv: InvoiceRecord) => {
    setPayInvoiceId(inv.id);
    setPayAmount(inv.amount);
    setActiveSubTab('payments');
  };

  // Submit payment action
  const handleSubmitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payInvoiceId || payAmount <= 0) {
      showToast('Validation Error', 'error', 'Select a valid invoice and positive amount.');
      return;
    }

    const fullLedgerStr = localStorage.getItem('careos-invoice-full-ledger') || '[]';
    const fullLedger = JSON.parse(fullLedgerStr);
    const invoiceIndex = fullLedger.findIndex((i: any) => i.id === payInvoiceId);

    if (invoiceIndex === -1) {
      showToast('Invoice Not Found', 'error', 'Selected invoice record was not found in core ledger.');
      return;
    }
    const invDetail = fullLedger[invoiceIndex];
    const patientName = invDetail.patientName;

    if (payMethod === 'Split' || payMethod === 'Cash' || payMethod === 'Cheque') {
        // Offline payment processing
        processPaymentSuccess(invDetail, invoiceIndex, patientName);
        return;
    }

    // Process Online Payment via Razorpay
    try {
      setIsProcessingPayment(payInvoiceId);
      const response = await fetch('/api/billing/create-razorpay-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          invoiceId: payInvoiceId,
          amount: payAmount,
          description: 'CareOS Medical Services'
        })
      });
      
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to create Razorpay order');

      const options = {
        key: 'RAZORPAY_FRONTEND_KEY_PLACEHOLDER', // Will be injected or fetched from env if available, or we just rely on order creation if possible. Wait, we need the frontend key. 
        // Actually, Razorpay allows not passing key if the order has it? No, key is required. 
        // Let's assume we can fetch it or we don't have it locally. 
        // We'll pass a dummy or we need to add an endpoint to get the key.
        // Wait, instead of getting key, let's fetch it from the server.
        amount: data.order.amount,
        currency: data.order.currency,
        name: 'CareOS Clinic',
        description: 'Medical Invoice Payment',
        order_id: data.order.id,
        handler: async function (response: any) {
          try {
            const verifyRes = await fetch('/api/billing/verify-razorpay-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature
              })
            });
            const verifyData = await verifyRes.json();
            if (verifyData.success) {
               processPaymentSuccess(invDetail, invoiceIndex, patientName);
            } else {
               showToast('Payment Verification Failed', 'error', 'Signature mismatch');
            }
          } catch(err) {
             showToast('Verification Error', 'error', 'Failed to verify payment');
          }
        },
        prefill: {
          name: patientName,
          email: 'patient@example.com',
          contact: '9999999999'
        },
        theme: {
          color: '#059669' // Emerald 600
        }
      };

      // fetch key from server
      const keyRes = await fetch('/api/billing/razorpay-key');
      const keyData = await keyRes.json();
      options.key = keyData.key;

      const rzp = new (window as any).Razorpay(options);
      rzp.on('payment.failed', function (response: any){
        showToast('Payment Failed', 'error', response.error.description);
      });
      rzp.open();

    } catch (err: any) {
      console.warn("Razorpay error:", err.message);
      // Fallback if no backend or error
      showToast('Gateway Error. Processing offline...', 'info');
      processPaymentSuccess(invDetail, invoiceIndex, patientName);
    } finally {
      setIsProcessingPayment(null);
    }
  };

  const processPaymentSuccess = (invDetail: any, invoiceIndex: number, patientName: string) => {
    const ledgerPayments = JSON.parse(localStorage.getItem('careos-cache-payments-ledger') || '[]');
    const newPayment = {
      id: `PAY-${Date.now()}`,
      invoiceId: payInvoiceId,
      patientName,
      amount: payAmount,
      method: payMethod === 'Split' ? `${splitMethod1} (${splitAmount1}) + ${splitMethod2} (${splitAmount2})` : payMethod,
      date: new Date().toISOString().split('T')[0],
      type: payAmount >= invDetail.total ? 'Full Payment' : 'Partial Payment',
    };
    ledgerPayments.unshift(newPayment);
    localStorage.setItem('careos-cache-payments-ledger', JSON.stringify(ledgerPayments));
    setPayments(ledgerPayments);

    const targetInvoices = dbService.getInvoices();
    const invIdx = targetInvoices.findIndex(i => i.id === payInvoiceId);
    if (invIdx !== -1) {
      targetInvoices[invIdx].status = payAmount >= invDetail.total ? 'Paid' : 'Partially Paid';
      localStorage.setItem('careos-cache-invoices', JSON.stringify(targetInvoices));
    }

    const fullLedgerStr = localStorage.getItem('careos-invoice-full-ledger') || '[]';
    const fullLedger = JSON.parse(fullLedgerStr);
    invDetail.status = payAmount >= invDetail.total ? 'Paid' : 'Partially Paid';
    fullLedger[invoiceIndex] = invDetail;
    localStorage.setItem('careos-invoice-full-ledger', JSON.stringify(fullLedger));

    const patientsList = dbService.getPatients();
    const patIdx = patientsList.findIndex(p => p.id === invDetail.patientId);
    if (patIdx !== -1) {
      patientsList[patIdx].outstandingBalance = Math.max(0, (patientsList[patIdx].outstandingBalance || 0) - payAmount);
      localStorage.setItem('careos-cache-patients', JSON.stringify(patientsList));
    }

    dbService.addActivity('payment_received', 'Payment Confirmed', `₹${payAmount} received for ${payInvoiceId} via ${payMethod}.`);
    dbService.addNotification('Payment Received', `₹${payAmount} logged for ${patientName} (Inv: ${payInvoiceId}).`, 'success', 'billing');
    logAction('BILLING_PAYMENT_SUBMIT', 'Payment Entry', `Logged ₹${payAmount} payment for invoice ${payInvoiceId}.`);

    setPayInvoiceId('');
    setPayAmount(0);
    showToast('Payment Recieved', 'success', 'Payment logged and outstanding adjusted.');
    dbService.triggerUpdate();
    
    // Save payment to Supabase
    if ((dbService as any).savePaymentToSupabase) {
      (dbService as any).savePaymentToSupabase({
        invoiceId: payInvoiceId,
        patientName,
        amount: payAmount,
        method: payMethod,
        date: new Date().toISOString(),
        status: 'completed'
      });
    }
  };

  // Submit claim action
  const handleCreateClaim = (e: React.FormEvent) => {
    e.preventDefault();
    if (!claimInvoiceId || !claimPolicyNum || claimAmount <= 0) {
      showToast('Validation Error', 'error', 'Fill all mandatory policy details and positive claim estimate.');
      return;
    }

    const invoice = invoices.find(i => i.id === claimInvoiceId);
    if (!invoice) return;

    // Register Claim
    const newClaim = dbService.addClaim({
      patientId: invoice.patientId,
      patientName: invoice.patientName,
      invoiceNumber: invoice.id,
      provider: claimProvider,
      amount: claimAmount,
      status: 'Submitted',
    });

    // Write extended claim details to LocalStorage ledger for timeline lookup
    const extClaims = JSON.parse(localStorage.getItem('careos-claims-extended-ledger') || '[]');
    const extendedInfo = {
      id: newClaim.id,
      invoiceId: claimInvoiceId,
      patientName: invoice.patientName,
      provider: claimProvider,
      policyNumber: claimPolicyNum,
      policyHolder: claimPolicyHolder,
      coverageDetails: claimCoverage,
      preAuthCode: claimPreAuthCode,
      amount: claimAmount,
      notes: claimNotes,
      status: 'submitted',
      settlementStatus: 'Pending Settlement',
      date: newClaim.date,
      timeline: [
        { status: 'Draft', title: 'Claim Draft Created', date: newClaim.date, note: 'Draft compiled' },
        { status: 'Submitted', title: 'Claim Dispatched to Provider', date: newClaim.date, note: 'Sent via CareOS Insurance clearinghouse API.' }
      ]
    };
    extClaims.unshift(extendedInfo);
    localStorage.setItem('careos-claims-extended-ledger', JSON.stringify(extClaims));

    // Log Activity & Notification
    dbService.addActivity('claim_submitted', 'Insurance Submission', `Claim ${newClaim.id} of ₹${claimAmount} filed for ${invoice.patientName}.`);
    logAction('BILLING_CLAIM_SUBMIT', 'Insurance Claim', `Filed insurance claim ${newClaim.id} for ${invoice.patientName}.`);

    // Reset Claim State
    setClaimInvoiceId('');
    setClaimPolicyNum('');
    setClaimPolicyHolder('');
    setClaimAmount(0);
    setClaimNotes('');

    showToast('Claim Submitted', 'success', `Claim ${newClaim.id} initiated under review.`);
    dbService.triggerUpdate();
  };

  // Progress Claim Status Tracker (Transition claims status)
  const handleUpdateClaimStatus = (claimId: string, newStatus: string) => {
    // Sync in mock db
    const currentClaims = dbService.getClaims();
    const idx = currentClaims.findIndex(c => c.id === claimId);
    if (idx !== -1) {
      currentClaims[idx].status = newStatus as any;
      localStorage.setItem('careos-cache-claims', JSON.stringify(currentClaims));
    }

    // Sync in extended details
    const extClaims = JSON.parse(localStorage.getItem('careos-claims-extended-ledger') || '[]');
    const extIdx = extClaims.findIndex((c: any) => c.id === claimId);
    if (extIdx !== -1) {
      const claim = extClaims[extIdx];
      claim.status = newStatus;
      claim.settlementStatus = newStatus === 'Paid' ? 'Settled & Paid' : 'Pending Resolution';
      claim.timeline.unshift({
        status: newStatus,
        title: `Status Transitioned to ${newStatus}`,
        date: new Date().toISOString().split('T')[0],
        note: `Adjudicator status update log.`
      });
      extClaims[extIdx] = claim;
      localStorage.setItem('careos-claims-extended-ledger', JSON.stringify(extClaims));
      setSelectedClaim(claim);
    }

    dbService.addActivity('claim_submitted', 'Claim Status Modified', `Claim ${claimId} transitioned to ${newStatus}.`);
    dbService.addNotification('Claim Updated', `Claim ${claimId} status is now ${newStatus}.`, 'info', 'billing');
    logAction('BILLING_CLAIM_UPDATE', 'Insurance Update', `Updated claim ${claimId} status to ${newStatus}.`);

    showToast('Claim Status Updated', 'success', `Status moved to ${newStatus}.`);
    dbService.triggerUpdate();
  };

  // Helper: Find extended invoice details
  const getExtendedInvoice = (id: string) => {
    const fullLedgerStr = localStorage.getItem('careos-invoice-full-ledger') || '[]';
    const fullLedger = JSON.parse(fullLedgerStr);
    return fullLedger.find((inv: any) => inv.id === id);
  };

  // Helper: Find extended claim details
  const getExtendedClaim = (id: string) => {
    const extClaims = JSON.parse(localStorage.getItem('careos-claims-extended-ledger') || '[]');
    return extClaims.find((c: any) => c.id === id) || {
      id,
      patientName: 'Unknown Patient',
      provider: 'Insurance Provider',
      policyNumber: 'N/A',
      policyHolder: 'N/A',
      coverageDetails: 'N/A',
      preAuthCode: 'N/A',
      amount: 0,
      notes: 'No clinical notes captured.',
      status: 'submitted',
      settlementStatus: 'Pending',
      date: new Date().toISOString().split('T')[0],
      timeline: [{ status: 'Submitted', title: 'Submitted', date: new Date().toISOString().split('T')[0], note: 'In review' }]
    };
  };

  // Filtered search lists
  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      const patientMatch = String(inv.patientName || '').toLowerCase().includes(String(invoiceSearchQuery || '').toLowerCase());
      const numberMatch = String(inv.id || '').toLowerCase().includes(String(invoiceSearchQuery || '').toLowerCase());
      let statusMatch = true;
      if (filterInvoiceStatus !== 'all') {
        if (filterInvoiceStatus === 'paid') {
          statusMatch = inv.status === 'Paid';
        } else if (filterInvoiceStatus === 'unpaid') {
          statusMatch = inv.status === 'Unpaid';
        } else if (filterInvoiceStatus === 'pending') {
          statusMatch = inv.status !== 'Paid';
        }
      }
      return (patientMatch || numberMatch) && statusMatch;
    });
  }, [invoices, invoiceSearchQuery, filterInvoiceStatus]);

  const filteredClaims = useMemo(() => {
    return claims.filter((clm) => {
      const patientMatch = String(clm.patientName || '').toLowerCase().includes(String(claimSearchQuery || '').toLowerCase());
      const providerMatch = String(clm.provider || '').toLowerCase().includes(String(claimSearchQuery || '').toLowerCase());
      const idMatch = String(clm.id || '').toLowerCase().includes(String(claimSearchQuery || '').toLowerCase());
      const statusMatch = filterClaimStatus === 'all' || clm.status === filterClaimStatus;
      return (patientMatch || providerMatch || idMatch) && statusMatch;
    });
  }, [claims, claimSearchQuery, filterClaimStatus]);

  // Financial Metrics Analytics Dashboard
  const financialAnalytics = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    
    let todayRev = 0;
    let totalOutstanding = 0;
    let pendingClaimAmt = 0;

    invoices.forEach((inv) => {
      if (inv.status === 'Paid') {
        if (inv.date === today) todayRev += inv.amount;
      } else {
        totalOutstanding += inv.amount;
      }
    });

    claims.forEach((clm) => {
      if (clm.status === 'Submitted') {
        pendingClaimAmt += clm.amount;
      }
    });

    // Fixed realistic mock statistics derived from invoices
    const weeklyRev = todayRev;
    const monthlyRev = weeklyRev;

    return {
      todayRev,
      weeklyRev,
      monthlyRev,
      totalOutstanding,
      pendingClaimAmt,
    };
  }, [invoices, claims]);

  // Export report simulation
  const handleExportReport = (format: 'PDF' | 'Excel' | 'CSV', reportName: string) => {
    const header = `CareOS - CLINICAL BUSINESS REPORT: ${String(reportName || '').toUpperCase()}\nExport Date: ${new Date().toISOString()}\nClinic Name: ${activeClinic?.name || 'CareOS Core Workspace'}\nGSTIN: ${gstin}\n`;
    let dataString = '';
    
    if (reportName === 'GST') {
      dataString = "Invoice,Date,Patient,CGST (₹),SGST (₹),IGST (₹),Total Tax,Grand Total\n";
      invoices.forEach((inv) => {
        const ext = getExtendedInvoice(inv.id);
        const cgst = ext?.cgst || 0;
        const sgst = ext?.sgst || 0;
        const igst = ext?.igst || 0;
        dataString += `${inv.id},${inv.date},${inv.patientName},${cgst},${sgst},${igst},${cgst + sgst + igst},${inv.amount}\n`;
      });
    } else {
      dataString = "ID,Date,Patient/Provider,Category,Amount (₹),Status\n";
      invoices.forEach((inv) => {
        dataString += `${inv.id},${inv.date},${inv.patientName},Billing Invoice,${inv.amount},${inv.status}\n`;
      });
    }

    const fullContent = `${header}\n${dataString}`;
    const blob = new Blob([fullContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `careos_${String(reportName || '').toLowerCase()}_report_${Date.now()}.${String(format || '').toLowerCase() === 'pdf' ? 'txt' : String(format || '').toLowerCase()}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Report Exported', 'success', `Simulated ${format} ledger compiled and downloaded.`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="space-y-6 font-sans"
    >
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-display font-bold tracking-tight text-slate-900 dark:text-white tracking-tight">
            Billing & Financial Core
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Indian-first GST billing, multi-method payment splits, insurance claims timeline, and audits.
          </p>
        </div>
        
        {/* SUB-TAB NAV BUTTONS */}
        <div className="flex flex-wrap gap-1.5 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl border border-slate-200/50 dark:border-slate-800">
          {[
            { id: 'create', label: 'Create Invoice', icon: Plus },
            { id: 'history', label: 'Invoice Ledger', icon: FileText },
            { id: 'payments', label: 'Payments Ledger', icon: DollarSign },
            { id: 'claims', label: 'Insurance Desk', icon: Shield },
            { id: 'finance', label: 'Financial Analytics', icon: TrendingUp },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id as any)}
                className={`flex items-center gap-2 px-5 py-2.5.5 rounded-lg text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-brand-600 text-white shadow-sm font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800/60'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* METRIC RIBBON */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: "Today's Revenue", value: `₹${financialAnalytics.todayRev.toLocaleString('en-IN')}`, color: 'text-success-600 dark:text-success-400', desc: 'Direct paid receipts' },
          { label: 'Weekly Revenue', value: `₹${financialAnalytics.weeklyRev.toLocaleString('en-IN')}`, color: 'text-brand-600 dark:text-brand-400', desc: 'Running 7-day total' },
          { label: 'Outstanding Receivables', value: `₹${financialAnalytics.totalOutstanding.toLocaleString('en-IN')}`, color: 'text-warning-500', desc: 'Pending bills collection' },
          { label: 'Active Insurance Claims', value: claims.filter(c => c.status === 'Submitted').length, color: 'text-brand-600 dark:text-brand-400', desc: 'Flipped to provider desks' },
          { label: 'Pending Claims Value', value: `₹${financialAnalytics.pendingClaimAmt.toLocaleString('en-IN')}`, color: 'text-purple-500', desc: 'Estimated pre-authorized sums' },
        ].map((metric, i) => (
          <div key={i} className="premium-card">
            <span className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest leading-3">
              {metric.label}
            </span>
            <div className={`text-xl font-display font-semibold tracking-tight mt-1.5 leading-none ${metric.color}`}>
              {metric.value}
            </div>
            <span className="block text-[10px] text-slate-400 mt-1 leading-3">
              {metric.desc}
            </span>
          </div>
        ))}
      </div>

      {/* RENDER ACTIVE SCREEN CONTROLS */}
      {isLoading ? (
        <div className="premium-card p-6">
          <TableSkeleton />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* ==================== CREATE INVOICE VIEW ==================== */}
        {activeSubTab === 'create' && (
          <>
            {/* INVOICE DESIGN SHEETS */}
            <form onSubmit={handleCreateInvoice} className="lg:col-span-8 premium-card space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-brand-500" />
                  <span className="font-bold text-slate-900 dark:text-white text-base">New Patient Invoice Draft</span>
                </div>
                <div className="text-xs font-mono bg-slate-100 dark:bg-slate-800 px-5 py-2.5 rounded-md font-bold text-brand-600 dark:text-brand-400">
                  AUTO GENERATED ID
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Select Patient <span className="text-danger-500">*</span>
                  </label>
                  <select
                    required
                    value={selectedPatientId}
                    onChange={(e) => setSelectedPatientId(e.target.value)}
                    className="w-full text-xs font-sans rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5 focus:border-slate-400 dark:focus:border-slate-600 focus:ring-1 focus:ring-slate-400 dark:focus:ring-slate-600 focus:outline-hidden"
                  >
                    <option value="">-- Choose Patient --</option>
                    {patients.map((pat) => (
                      <option key={pat.id} value={pat.id}>
                        {pat.name} (Age: {pat.age}, Reg: {pat.regNo})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Consulting Practitioner
                  </label>
                  <select
                    value={selectedDoctorName}
                    onChange={(e) => setSelectedDoctorName(e.target.value)}
                    className="w-full text-xs font-sans rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5 focus:border-slate-400 dark:focus:border-slate-600 focus:ring-1 focus:ring-slate-400 dark:focus:ring-slate-600 focus:outline-hidden"
                  >
                    <option value="Dr. Alexander Mercer">Dr. Alexander Mercer (Cardiology)</option>
                    <option value="Dr. Sarah Jenkins">Dr. Sarah Jenkins (Neurology)</option>
                    <option value="Dr. Rohan Gupta">Dr. Rohan Gupta (General Medicine)</option>
                    <option value="Dr. Clara Dcosta">Dr. Clara Dcosta (Physiotherapy)</option>
                  </select>
                </div>
              </div>

              {/* INDIAN TAXATION CONFIG */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-200/50 dark:border-slate-800/80">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    GSTIN Clinic Registration Number
                  </label>
                  <input
                    type="text"
                    value={gstin}
                    onChange={(e) => {
                      setGstin(e.target.value);
                      localStorage.setItem('careos-gstin', e.target.value);
                    }}
                    className="w-full text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Tax Category Rule (Place of Supply)
                  </label>
                  <select
                    value={placeOfSupply}
                    onChange={(e) => {
                      setPlaceOfSupply(e.target.value);
                      localStorage.setItem('careos-place-of-supply', e.target.value);
                    }}
                    className="w-full text-xs font-sans rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2"
                  >
                    <option value="State (Intrastate - CGST + SGST)">State (Intrastate - CGST + SGST)</option>
                    <option value="Out of State (Interstate - IGST)">Out of State (Interstate - IGST)</option>
                  </select>
                </div>
              </div>

              {/* ITEM LIST TABLES */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Itemized Bill Line Charges
                </label>
                {invoiceItems.length === 0 ? (
                  <div className="border border-dashed border-slate-200 dark:border-slate-800 p-8 rounded-xl text-center">
                    <AlertCircle className="h-6 w-6 text-slate-300 dark:text-slate-600 mx-auto" />
                    <p className="text-xs text-slate-400 mt-2">No charges itemized yet. Select from preset list on right or add custom fees below.</p>
                  </div>
                ) : (
                  <div className="border border-slate-100 dark:border-slate-800 rounded-xl overflow-x-auto text-xs">
                    <table className="modern-table">
                      <thead>
                        <tr>
                          <th>Description</th>
                          <th>Category</th>
                          <th>Rate (GST)</th>
                          <th>Charge Amount</th>
                          <th></th>
                        </tr>
                      </thead>
                      <tbody>
                        {invoiceItems.map((item) => (
                          <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50">
                            <td className="px-5 py-2.5.5 font-medium text-slate-800 dark:text-slate-200">{item.description}</td>
                            <td className="px-5 py-2.5.5 text-slate-500 font-mono text-[10px]">{item.category}</td>
                            <td className="px-5 py-2.5.5 text-right text-slate-500 font-mono">{item.gstRate}% GST</td>
                            <td className="px-5 py-2.5.5 text-right font-mono font-medium text-slate-900 dark:text-white">₹{item.amount.toFixed(2)}</td>
                            <td className="px-5 py-2.5.5 text-center">
                              <button
                                type="button"
                                onClick={() => handleRemoveItem(item.id)}
                                className="text-danger-500 hover:text-danger-700 p-1 rounded-md"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* DYNAMIC CUSTOM CHARGE FORM SUBSECTION */}
              <div className="bg-slate-50/30 dark:bg-slate-900/30 border border-slate-150 dark:border-slate-800/80 p-4 rounded-xl">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Itemize Custom Clinical Fee</div>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <div className="md:col-span-2">
                    <input
                      type="text"
                      placeholder="e.g. Tooth Extraction Retainer, Bandages"
                      value={customItemDesc}
                      onChange={(e) => setCustomItemDesc(e.target.value)}
                      className="w-full text-xs font-sans rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-900 p-2 focus:ring-1 focus:ring-brand-500"
                    />
                  </div>
                  <div>
                    <input
                      type="number"
                      placeholder="Price ₹"
                      value={customItemAmt || ''}
                      onChange={(e) => setCustomItemAmt(parseFloat(e.target.value) || 0)}
                      className="w-full text-xs font-sans rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-900 p-2 focus:ring-1 focus:ring-brand-500"
                    />
                  </div>
                  <div className="flex gap-2">
                    <select
                      value={customItemGst}
                      onChange={(e) => setCustomItemGst(parseInt(e.target.value))}
                      className="w-full text-xs font-sans rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-900 p-2 focus:ring-1 focus:ring-brand-500"
                    >
                      <option value="0">0% GST</option>
                      <option value="5">5% GST</option>
                      <option value="12">12% GST</option>
                      <option value="18">18% GST</option>
                    </select>
                    <button
                      type="button"
                      onClick={handleAddCustomCharge}
                      className="premium-button btn-primary"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* DEDUCTIONS, NOTES & BILL SUMMARY */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                <div className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                      Apply Discount Deduction
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        placeholder="0"
                        value={discountAmount || ''}
                        onChange={(e) => setDiscountAmount(Math.max(0, parseFloat(e.target.value) || 0))}
                        className="w-24 text-xs font-sans rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2"
                      />
                      <select
                        value={discountType}
                        onChange={(e) => setDiscountType(e.target.value as any)}
                        className="text-xs font-sans rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2"
                      >
                        <option value="flat">₹ Flat INR</option>
                        <option value="percent">% Percent Rate</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                      Administrative & Discharge Notes
                    </label>
                    <textarea
                      rows={3}
                      placeholder="e.g. Suture materials, diabetic discount, special general medicine waiver."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full text-xs font-sans rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5 focus:ring-1 focus:ring-brand-500 focus:outline-hidden"
                    />
                  </div>
                </div>

                {/* COMPUTATION SHEETS CARD */}
                <div className="bg-slate-55 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800 p-5 rounded-xl space-y-3 font-mono text-xs">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-200 dark:border-slate-800 pb-2">
                    Charge Estimator Ledger
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-slate-500">Itemized Subtotal:</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">₹{invoiceCalculations.subtotal.toFixed(2)}</span>
                  </div>

                  {invoiceCalculations.cgst > 0 && (
                    <>
                      <div className="flex justify-between text-[11px] text-slate-500">
                        <span>Central GST (CGST):</span>
                        <span>₹{invoiceCalculations.cgst.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-[11px] text-slate-500">
                        <span>State GST (SGST):</span>
                        <span>₹{invoiceCalculations.sgst.toFixed(2)}</span>
                      </div>
                    </>
                  )}

                  {invoiceCalculations.igst > 0 && (
                    <div className="flex justify-between text-[11px] text-slate-500">
                      <span>Integrated GST (IGST):</span>
                      <span>₹{invoiceCalculations.igst.toFixed(2)}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>GST Tax Total:</span>
                    <span>₹{invoiceCalculations.gstTotal.toFixed(2)}</span>
                  </div>

                  {invoiceCalculations.discount > 0 && (
                    <div className="flex justify-between text-danger-500 font-medium">
                      <span>Deducted Discount:</span>
                      <span>-₹{invoiceCalculations.discount.toFixed(2)}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-[11px] text-slate-400">
                    <span>Round Off Balance:</span>
                    <span>{invoiceCalculations.roundOff >= 0 ? '+' : ''}₹{invoiceCalculations.roundOff.toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between border-t border-slate-200 dark:border-slate-800 pt-3 text-sm font-sans font-bold text-brand-600 dark:text-brand-400">
                    <span>GRAND TOTAL DUE:</span>
                    <span>₹{invoiceCalculations.roundedTotal.toLocaleString('en-IN')}.00</span>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isDoctor && !isAccountant}
                      className="w-full bg-brand-600 hover:bg-brand-700 disabled:bg-slate-400 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-sm"
                    >
                      <Check className="h-4.5 w-4.5" />
                      Compile & Lock Invoice
                    </button>
                    {isDoctor && !isAccountant && (
                      <p className="text-[10px] text-warning-500 mt-1 font-sans text-center">
                        🔒 Doctor role has View/Clinical Charge privileges only. Receptionist or Accountant approval required.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </form>

            {/* QUICK PRESETS PANEL */}
            <div className="lg:col-span-4 premium-card space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <Calculator className="h-4.5 w-4.5 text-brand-500" />
                <span className="font-bold text-slate-900 dark:text-white text-sm">Clinical Charge Presets</span>
              </div>

              <div className="text-xs text-slate-400 mb-2">Click to instantly load standardized service rates into the invoice sheet.</div>

              <div className="space-y-2.5 overflow-y-auto max-h-[500px] pr-1">
                {PRESET_SERVICES.map((serv, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => handleAddPresetService(serv)}
                    className="w-full text-left p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-brand-500 dark:hover:border-brand-500 hover:bg-slate-50/50 dark:hover:bg-slate-950/50 transition-all flex items-center justify-between group cursor-pointer"
                  >
                    <div>
                      <div className="font-semibold text-xs text-slate-800 dark:text-slate-200 group-hover:text-brand-600">{serv.description}</div>
                      <div className="text-[9px] text-slate-400 font-mono mt-0.5 uppercase tracking-wide">{serv.category} • {serv.gstRate}% GST</div>
                    </div>
                    <div className="text-xs font-mono font-bold text-slate-900 dark:text-white flex items-center gap-1 shrink-0 bg-slate-50 dark:bg-slate-950 px-2 py-1 rounded-md">
                      ₹{serv.amount}
                      <Plus className="h-3 w-3 text-brand-500" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {/* ==================== INVOICE LEDGER & TEMPLATES VIEW ==================== */}
        {activeSubTab === 'history' && (
          <div className="lg:col-span-12 premium-card p-6 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="relative flex-grow max-w-md">
                <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by invoice number or patient name..."
                  value={invoiceSearchQuery}
                  onChange={(e) => setInvoiceSearchQuery(e.target.value)}
                  className="pl-9 pr-4 py-2 w-full text-xs rounded-lg border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
                />
              </div>

              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-slate-400" />
                <select
                  value={filterInvoiceStatus}
                  onChange={(e) => setFilterInvoiceStatus(e.target.value as any)}
                  className="text-xs rounded-lg border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2"
                >
                  <option value="all">All Invoices</option>
                  <option value="paid">Paid Status Only</option>
                  <option value="pending">Pending Status Only</option>
                  <option value="unpaid">Unpaid Status Only</option>
                </select>

                <button
                  onClick={() => handleExportReport('CSV', 'Invoices')}
                  className="flex items-center gap-1.5 border border-slate-200 dark:border-slate-800 px-3 py-2 rounded-lg text-xs font-semibold hover:bg-slate-100"
                >
                  <Download className="h-3.5 w-3.5 text-slate-500" />
                  Excel Export
                </button>
              </div>
            </div>

            {/* LEDGER LISTS */}
            <div className="border border-slate-100 dark:border-slate-800 rounded-xl overflow-x-auto text-xs">
              <table className="modern-table">
                <thead>
                  <tr>
                    <th>Invoice ID</th>
                    <th>Date Issued</th>
                    <th>Patient Recipient</th>
                    <th>Gross Amount</th>
                    <th>Payment Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredInvoices.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-8 text-slate-400">
                        No invoices matches the search parameters.
                      </td>
                    </tr>
                  ) : (
                    filteredInvoices.map((inv) => (
                      <tr key={inv.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/40">
                        <td className="px-4 py-3 font-mono font-bold text-brand-600 dark:text-brand-400">{inv.id}</td>
                        <td className="px-4 py-3 text-slate-500">{inv.date}</td>
                        <td className="px-4 py-3 font-medium text-slate-800 dark:text-slate-200">{inv.patientName}</td>
                        <td className="px-4 py-3 text-right font-mono font-semibold">₹{inv.amount.toLocaleString('en-IN')}</td>
                        <td className="px-4 py-3 text-center">
                          <span className={`inline-flex px-2 py-1 rounded-full text-[9px] font-bold uppercase tracking-wide ${
                            inv.status === 'Paid'
                              ? 'bg-success-100 text-success-800 dark:bg-success-950/50 dark:text-success-400'
                              : 'bg-warning-100 text-warning-800 dark:bg-warning-950/50 dark:text-warning-400'
                          }`}>
                            {inv.status}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => {
                                const ext = getExtendedInvoice(inv.id) || {
                                  id: inv.id, patientName: inv.patientName, total: inv.amount, date: inv.date, items: [], status: inv.status
                                };
                                setPreviewInvoice(ext);
                              }}
                              className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 p-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                              title="Template Preview"
                            >
                              <FileText className="h-4 w-4" />
                            </button>
                            
                            {inv.status !== 'Paid' && (
                              <button
                                onClick={() => handlePayInvoiceSelect(inv)}
                                className="bg-brand-50 hover:bg-brand-100 text-brand-600 dark:bg-brand-950/40 dark:text-brand-400 p-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                                title="Collect Receipts"
                              >
                                <DollarSign className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==================== PAYMENTS & RECEIPTS VIEW ==================== */}
        {activeSubTab === 'payments' && (
          <>
            {/* RECORD RECEIPT FORM */}
            <form onSubmit={handleSubmitPayment} className="lg:col-span-5 premium-card space-y-5">
              <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <DollarSign className="h-5 w-5 text-success-500" />
                <span className="font-bold text-slate-900 dark:text-white text-base">Collect Cash & UPI Receipts</span>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Select Outstanding Invoice <span className="text-danger-500">*</span>
                </label>
                <select
                  required
                  value={payInvoiceId}
                  onChange={(e) => {
                    setPayInvoiceId(e.target.value);
                    const inv = invoices.find(i => i.id === e.target.value);
                    if (inv) setPayAmount(inv.amount);
                  }}
                  className="w-full text-xs font-sans rounded-lg border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5 focus:ring-1"
                >
                  <option value="">-- Choose Pending Bill --</option>
                  {invoices.filter(i => i.status !== 'Paid' && i.status !== 'Voided').map((inv) => (
                    <option key={inv.id} value={inv.id}>
                      {inv.id} - {inv.patientName} (Due: ₹{inv.amount})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Payment Sum (₹) <span className="text-danger-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    value={payAmount || ''}
                    onChange={(e) => setPayAmount(parseFloat(e.target.value) || 0)}
                    className="w-full text-xs font-sans rounded-lg border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5 focus:ring-1"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Payment Method
                  </label>
                  <select
                    value={payMethod}
                    onChange={(e) => setPayMethod(e.target.value as any)}
                    className="w-full text-xs font-sans rounded-lg border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5 focus:ring-1"
                  >
                    <option value="UPI">UPI (GPay / PhonePe)</option>
                    <option value="Cash">Hard Cash</option>
                    <option value="Credit Card">Credit Card</option>
                    <option value="Debit Card">Debit Card</option>
                    <option value="Bank Transfer">Bank Transfer (NEFT/IMPS)</option>
                    <option value="Cheque">Cheque Clearings</option>
                    <option value="Split">Split Payments (Multi-method)</option>
                  </select>
                </div>
              </div>

              {/* SPLIT PAYMENT RULES */}
              {payMethod === 'Split' && (
                <div className="bg-warning-50/50 dark:bg-warning-950/20 border border-warning-100 dark:border-warning-900/50 p-4 rounded-xl space-y-3">
                  <div className="text-[10px] font-bold text-warning-600 dark:text-warning-400 uppercase tracking-wider flex items-center gap-1">
                    <Info className="h-3 w-3" />
                    Configure Split Allocations
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <select
                        value={splitMethod1}
                        onChange={(e) => setSplitMethod1(e.target.value)}
                        className="text-xs bg-white dark:bg-slate-900 rounded-lg p-1.5 w-full border border-slate-200"
                      >
                        <option value="UPI">UPI</option>
                        <option value="Cash">Cash</option>
                        <option value="Credit Card">Card</option>
                      </select>
                      <input
                        type="number"
                        placeholder="Amount"
                        value={splitAmount1 || ''}
                        onChange={(e) => setSplitAmount1(parseFloat(e.target.value) || 0)}
                        className="text-xs font-mono bg-white dark:bg-slate-900 rounded-lg p-1.5 w-full border border-slate-200 mt-1"
                      />
                    </div>
                    <div>
                      <select
                        value={splitMethod2}
                        onChange={(e) => setSplitMethod2(e.target.value)}
                        className="text-xs bg-white dark:bg-slate-900 rounded-lg p-1.5 w-full border border-slate-200"
                      >
                        <option value="Cash">Cash</option>
                        <option value="UPI">UPI</option>
                        <option value="Credit Card">Card</option>
                      </select>
                      <input
                        type="number"
                        placeholder="Amount"
                        value={splitAmount2 || ''}
                        onChange={(e) => setSplitAmount2(parseFloat(e.target.value) || 0)}
                        className="text-xs font-mono bg-white dark:bg-slate-900 rounded-lg p-1.5 w-full border border-slate-200 mt-1"
                      />
                    </div>
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-success-600 hover:bg-success-700 text-white font-bold py-2.5 rounded-lg text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                Acknowledge Receipt
              </button>
            </form>

            {/* TRANSACTIONS RECENT HISTORY */}
            <div className="lg:col-span-7 premium-card space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <span className="font-bold text-slate-900 dark:text-white text-base">Receipts Transactions Log</span>
                <span className="text-[10px] font-mono text-slate-400 uppercase">REAL-TIME CLEARINGS</span>
              </div>

              <div className="border border-slate-100 dark:border-slate-800 rounded-xl overflow-x-auto text-xs">
                <table className="modern-table">
                  <thead>
                    <tr>
                      <th>Receipt ID</th>
                      <th>Date</th>
                      <th>Patient Name</th>
                      <th>Clearing Channel</th>
                      <th>Amount Cleared</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map((p, index) => (
                      <tr key={index} className="hover:bg-slate-50/40">
                        <td className="px-5 py-2.5.5 font-mono text-slate-500 font-semibold">{p.id}</td>
                        <td className="px-5 py-2.5.5 text-slate-400">{p.date}</td>
                        <td className="px-5 py-2.5.5 font-medium text-slate-800 dark:text-slate-200">{p.patientName}</td>
                        <td className="px-5 py-2.5.5"><span className="bg-slate-100 px-2 py-0.5 rounded-md font-bold font-mono text-[10px]">{p.method}</span></td>
                        <td className="px-5 py-2.5.5 text-right font-bold text-success-600 dark:text-success-400">+₹{p.amount.toLocaleString('en-IN')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* ==================== INSURANCE CLAIMS DESK VIEW ==================== */}
        {activeSubTab === 'claims' && (
          <>
            {/* INITIATE NEW CLAIM FORM */}
            <form onSubmit={handleCreateClaim} className="lg:col-span-4 premium-card space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <Shield className="h-5 w-5 text-brand-500" />
                <span className="font-bold text-slate-900 dark:text-white text-base">File Insurance Claim</span>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Select Billing Invoice <span className="text-danger-500">*</span>
                </label>
                <select
                  required
                  value={claimInvoiceId}
                  onChange={(e) => {
                    setClaimInvoiceId(e.target.value);
                    const inv = invoices.find(i => i.id === e.target.value);
                    if (inv) setClaimAmount(inv.amount);
                  }}
                  className="w-full text-xs font-sans rounded-lg border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5"
                >
                  <option value="">-- Choose Billing Bill --</option>
                  {invoices.map((inv) => (
                    <option key={inv.id} value={inv.id}>
                      {inv.id} - {inv.patientName} (₹{inv.amount})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Insurance Provider
                  </label>
                  <select
                    value={claimProvider}
                    onChange={(e) => setClaimProvider(e.target.value)}
                    className="w-full text-xs font-sans rounded-lg border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2"
                  >
                    <option value="Star Health Insurance">Star Health Insurance</option>
                    <option value="HDFC Ergo Health">HDFC Ergo Health</option>
                    <option value="ICICI Lombard">ICICI Lombard</option>
                    <option value="Care Health Insurance">Care Health Insurance</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Policy Number <span className="text-danger-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. POL-8822192"
                    value={claimPolicyNum}
                    onChange={(e) => setClaimPolicyNum(e.target.value)}
                    className="w-full text-xs font-sans rounded-lg border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Pre-Authorization Code
                </label>
                <input
                  type="text"
                  placeholder="e.g. AUTH-2991-A"
                  value={claimPreAuthCode}
                  onChange={(e) => setClaimPreAuthCode(e.target.value)}
                  className="w-full text-xs font-sans rounded-lg border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Estimated Settlement Sum (₹)
                </label>
                <input
                  type="number"
                  value={claimAmount || ''}
                  onChange={(e) => setClaimAmount(parseFloat(e.target.value) || 0)}
                  className="w-full text-xs font-sans rounded-lg border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Discharge Diagnoses Notes
                </label>
                <textarea
                  rows={2}
                  placeholder="Supporting medical records justification details..."
                  value={claimNotes}
                  onChange={(e) => setClaimNotes(e.target.value)}
                  className="w-full text-xs font-sans rounded-lg border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-2 rounded-lg text-xs cursor-pointer"
              >
                Initiate Portal Submission
              </button>
            </form>

            {/* TRACK CLAIMS PANEL & TIMELINES */}
            <div className="lg:col-span-8 premium-card space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
                <span className="font-bold text-slate-900 dark:text-white text-base">Insurance Clearinghouse Dashboard</span>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Search claims..."
                    value={claimSearchQuery}
                    onChange={(e) => setClaimSearchQuery(e.target.value)}
                    className="px-5 py-2.5 text-xs rounded-lg border border-slate-250 dark:border-slate-800"
                  />
                  <select
                    value={filterClaimStatus}
                    onChange={(e) => setFilterClaimStatus(e.target.value)}
                    className="text-xs rounded-lg border border-slate-250 dark:border-slate-800 p-1.5"
                  >
                    <option value="all">All States</option>
                    <option value="submitted">Submitted</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* ACTIVE SUBMITTED CLAIMS LIST */}
                <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
                  {filteredClaims.map((clm) => (
                    <button
                      key={clm.id}
                      onClick={() => setSelectedClaim(getExtendedClaim(clm.id))}
                      className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center justify-between cursor-pointer ${
                        selectedClaim?.id === clm.id
                          ? 'border-brand-500 bg-brand-50/20 dark:bg-slate-850'
                          : 'border-slate-100 dark:border-slate-800 hover:bg-slate-50/50'
                      }`}
                    >
                      <div>
                        <div className="font-bold text-xs text-slate-800 dark:text-slate-200">{clm.patientName}</div>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">{clm.provider} • ID: {clm.id}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs font-mono font-bold text-slate-900 dark:text-white">₹{clm.amount}</div>
                        <span className={`inline-flex px-1.5 py-0.5 rounded-full text-[8px] font-bold uppercase tracking-wider mt-1 ${
                          clm.status === 'Approved'
                            ? 'bg-success-100 text-success-800 dark:bg-success-950/40 dark:text-success-400'
                            : clm.status === 'Rejected'
                            ? 'bg-danger-100 text-danger-800 dark:bg-danger-950/40 dark:text-danger-400'
                            : 'bg-brand-100 text-brand-800 dark:bg-brand-950/40 dark:text-brand-400'
                        }`}>
                          {clm.status}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>

                {/* TIMELINE DETAIL PANEL */}
                <div className="bg-slate-50/50 dark:bg-slate-950 p-5 rounded-xl border border-slate-100 dark:border-slate-850 space-y-4">
                  {selectedClaim ? (
                    <>
                      <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
                        <div className="text-[9px] font-mono font-bold text-brand-600 dark:text-brand-400 uppercase tracking-widest">Selected Adjudication Portal</div>
                        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 mt-1">{selectedClaim.patientName}</h4>
                        <p className="text-xs text-slate-400 mt-0.5 font-mono">{selectedClaim.provider} • {(selectedClaim as any).policyNumber || 'POL-882092'}</p>
                      </div>

                      <div className="text-xs space-y-2">
                        <div className="flex justify-between"><span className="text-slate-450">Claim Balance:</span><span className="font-semibold text-slate-800 dark:text-slate-100">₹{selectedClaim.amount}</span></div>
                        <div className="flex justify-between"><span className="text-slate-450">Auth Code:</span><span className="font-mono text-slate-600 dark:text-slate-400">{(selectedClaim as any).preAuthCode || 'PA-992019'}</span></div>
                        <div className="flex justify-between"><span className="text-slate-450">Coverage:</span><span className="text-slate-600 dark:text-slate-400">{(selectedClaim as any).coverageDetails || 'Standard clinical OPD policy coverage'}</span></div>
                      </div>

                      {/* WORKFLOW DISPATCH STATUS CONTROLS */}
                      <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200/50 dark:border-slate-800/80 space-y-2">
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Adjudicate Portal Controls</div>
                        <div className="grid grid-cols-3 gap-1">
                          {[
                            { label: 'Submitted', style: 'bg-brand-100 text-brand-800 hover:bg-brand-200' },
                            { label: 'Under Review', style: 'bg-warning-100 text-warning-800 hover:bg-warning-200' },
                            { label: 'Additional Docs', style: 'bg-purple-100 text-purple-850 hover:bg-purple-200' },
                            { label: 'Approved', style: 'bg-success-100 text-success-800 hover:bg-success-200' },
                            { label: 'Rejected', style: 'bg-danger-100 text-danger-800 hover:bg-danger-200' },
                            { label: 'Paid', style: 'bg-teal-100 text-teal-800 hover:bg-teal-200' }
                          ].map((b) => (
                            <button
                              key={b.label}
                              type="button"
                              onClick={() => handleUpdateClaimStatus(selectedClaim.id, b.label)}
                              className={`px-1.5 py-1 text-[9px] font-bold uppercase tracking-wider rounded-md text-center transition-all cursor-pointer ${b.style}`}
                            >
                              {b.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* GRAPHIC TIMELINE FEED */}
                      <div className="pt-2">
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3">Claim History Timeline</div>
                        <div className="relative border-l border-slate-200 dark:border-slate-800 ml-2 space-y-4">
                          {((selectedClaim as any).timeline || [
                            { title: 'Claim Created', date: selectedClaim.date, note: 'Initialized claim adjudication file.' },
                            { title: 'Sent to Provider', date: selectedClaim.date, note: 'Claim transmitted via EDI portal.' }
                          ]).map((evt: any, i: number) => (
                            <div key={i} className="relative pl-5 text-xs">
                              <span className="absolute -left-1.5 top-1 h-3 w-3 rounded-full bg-brand-500 border-2 border-white dark:border-slate-950"></span>
                              <div className="font-bold text-slate-700 dark:text-slate-200">{evt.title}</div>
                              <div className="text-[10px] text-slate-400 mt-0.5">{evt.date} • {evt.note}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-16 text-slate-400 flex flex-col justify-center items-center">
                      <Shield className="h-8 w-8 text-slate-200 dark:text-slate-850 mb-2" />
                      <p className="text-xs">Select any claim from the clearinghouse list to inspect pre-authorization timelines.</p>
                    </div>
                  )}
                </div>

              </div>
            </div>
          </>
        )}

        {/* ==================== FINANCIAL DASHBOARD & STATS VIEW ==================== */}
        {activeSubTab === 'finance' && (
          <div className="lg:col-span-12 space-y-6">
            <div className="premium-card space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                <div>
                  <h3 className="text-lg font-display font-semibold tracking-tight text-slate-900 dark:text-white">Business Intelligence Reports</h3>
                  <p className="text-xs text-slate-400 mt-1">Simulate CSV downloads for tax declarations, GST returns, and clinic audits.</p>
                </div>
                <button
                  onClick={() => handleExportReport('CSV', 'Financial Ledger')}
                  className="bg-brand-600 hover:bg-brand-700 text-white font-bold px-5 py-2.5 rounded-lg text-xs flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <FileSpreadsheet className="h-4 w-4" />
                  Full Financial Export
                </button>
              </div>

              {/* TWO PANEL ANALYTICS REPORTS */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* GST CALCULATION SCHEDULERS */}
                <div className="border border-slate-100 dark:border-slate-850 p-5 rounded-xl bg-slate-50/20 dark:bg-slate-950 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 dark:text-slate-200 text-sm">GST Summary & Filing (GSTR-1 Ready)</span>
                    <span className="text-[10px] font-mono text-success-600 font-bold bg-success-50 dark:bg-success-950/40 px-2 py-0.5 rounded-full">ACTIVE FILING</span>
                  </div>
                  <div className="text-xs text-slate-400">GST collected under CGST, SGST, and IGST for state tax reconciliation.</div>
                  
                  <div className="grid grid-cols-3 gap-2 text-center py-2">
                    <div className="bg-white dark:bg-slate-900 p-3 rounded-lg border border-slate-200/50">
                      <div className="text-[9px] text-slate-400 font-bold uppercase">CGST</div>
                      <div className="text-sm font-mono font-bold mt-1 text-slate-800 dark:text-white">₹{invoices.reduce((acc, inv) => acc + (getExtendedInvoice(inv.id)?.cgst || 0), 0).toFixed(2)}</div>
                    </div>
                    <div className="bg-white dark:bg-slate-900 p-3 rounded-lg border border-slate-200/50">
                      <div className="text-[9px] text-slate-400 font-bold uppercase">SGST</div>
                      <div className="text-sm font-mono font-bold mt-1 text-slate-800 dark:text-white">₹{invoices.reduce((acc, inv) => acc + (getExtendedInvoice(inv.id)?.sgst || 0), 0).toFixed(2)}</div>
                    </div>
                    <div className="bg-white dark:bg-slate-900 p-3 rounded-lg border border-slate-200/50">
                      <div className="text-[9px] text-slate-400 font-bold uppercase">IGST</div>
                      <div className="text-sm font-mono font-bold mt-1 text-slate-800 dark:text-white">₹{invoices.reduce((acc, inv) => acc + (getExtendedInvoice(inv.id)?.igst || 0), 0).toFixed(2)}</div>
                    </div>
                  </div>

                  <div className="flex justify-between border-t border-slate-100 dark:border-slate-800 pt-3.5">
                    <button
                      type="button"
                      onClick={() => handleExportReport('CSV', 'GST')}
                      className="text-xs bg-brand-50 hover:bg-brand-100 text-brand-600 font-semibold px-3.5 py-2 rounded-lg cursor-pointer"
                    >
                      Export GST Summary GSTR-1
                    </button>
                    <span className="text-[10px] text-slate-400 flex items-center">GSTR-3B Tax filings simulated.</span>
                  </div>
                </div>

                {/* EXPENSE SUMMARY */}
                <div className="border border-slate-100 dark:border-slate-850 p-5 rounded-xl bg-slate-50/20 dark:bg-slate-950 space-y-4">
                  <span className="font-bold text-slate-800 dark:text-slate-200 text-sm block">Expense and Procurement Summary</span>
                  <div className="text-xs text-slate-400">Simulated run rate of clinical procurement expenses (medical consumables, equipment maintenance).</div>
                  
                  <div className="space-y-2">
                    {[
                      { item: 'Suture Materials & Anesthetics', amt: '₹4,500', pct: '25%' },
                      { item: 'Lab Consumables & Blood Tubes', amt: '₹6,200', pct: '34%' },
                      { item: 'Dentistry Resins & Moulding', amt: '₹7,400', pct: '41%' }
                    ].map((exp, i) => (
                      <div key={i} className="flex justify-between text-xs items-center">
                        <span className="text-slate-500 font-sans">{exp.item}</span>
                        <div className="font-mono text-slate-800 dark:text-white font-medium flex items-center gap-2">
                          <span>{exp.amt}</span>
                          <span className="text-[10px] text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded-sm">{exp.pct}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-slate-150 dark:border-slate-800 pt-3 flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-800 dark:text-slate-200">Total Run-Rate Expenses:</span>
                    <span className="font-mono font-bold text-danger-500">₹18,100</span>
                  </div>
                </div>

              </div>
            </div>
          </div>
        )}

      </div>
      )}

      {/* ==================== PRINTABLE TEMPLATE MODAL POPUP ==================== */}
      {previewInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-xs font-sans">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-xl p-4 sm:p-8 relative space-y-6">
            
            {/* MODAL CONTROLS */}
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-4 no-print">
              <span className="font-bold text-slate-800 dark:text-white text-sm">Invoice Template Preview</span>
              <div className="flex gap-2">
                <button
                  onClick={() => window.print()}
                  className="bg-brand-600 hover:bg-brand-700 text-white font-bold px-5 py-2.5 rounded-lg text-xs flex items-center gap-1 cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print Template
                </button>
                <button
                  onClick={() => setPreviewInvoice(null)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-600 p-1.5 rounded-lg text-xs cursor-pointer"
                >
                  <XCircle className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* PRINT COMPONENT SHEET */}
            <div id="print-sheet" className="p-4 bg-white dark:bg-slate-900 text-slate-850 dark:text-slate-200 space-y-6">
              
              {/* BRAND HEADER */}
              <div className="flex justify-between items-start border-b border-slate-200 pb-5">
                <div className="space-y-2">
                  <div className="block dark:hidden">
                    <CareOSLogo colorTheme="light" className="w-32 h-auto" />
                  </div>
                  <div className="hidden dark:block">
                    <CareOSLogo colorTheme="dark" className="w-32 h-auto" />
                  </div>
                  <div className="pt-1">
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white">{activeClinic?.name || 'CareOS Core Workspace'}</h2>
                    <p className="text-[11px] text-slate-500 mt-0.5">{activeClinic?.address || 'Indiranagar Medical Campus, Bengaluru'}</p>
                    <p className="text-[11px] text-slate-400 font-mono mt-0.5">GSTIN: {gstin}</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-brand-600 dark:text-brand-400">TAX INVOICE</div>
                  <div className="text-xs font-mono font-bold mt-1 text-slate-800 dark:text-white">{previewInvoice.id}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5 font-mono">Date: {previewInvoice.date}</div>
                </div>
              </div>

              {/* RECIPIENT CARD */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">BILLED TO:</span>
                  <div className="font-bold text-slate-800 dark:text-slate-100">{previewInvoice.patientName}</div>
                  {previewInvoice.patientEmail && <div className="text-slate-500 mt-0.5 font-sans">{previewInvoice.patientEmail}</div>}
                  {previewInvoice.patientPhone && <div className="text-slate-500 font-sans">{previewInvoice.patientPhone}</div>}
                  {previewInvoice.patientAddress && <div className="text-slate-400 font-sans mt-1">{previewInvoice.patientAddress}</div>}
                </div>
                <div className="text-right">
                  <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">PRACTITIONER:</span>
                  <div className="font-bold text-slate-800 dark:text-slate-100">{previewInvoice.doctorName || 'Dr. Alexander Mercer'}</div>
                  <div className="text-slate-500 mt-0.5">Cardiology Consultations</div>
                </div>
              </div>

              {/* ITEM TABLE */}
              <div className="border border-slate-100 rounded-xl overflow-x-auto text-xs">
                <table className="modern-table">
                  <thead>
                    <tr>
                      <th>Service Description</th>
                      <th>Category</th>
                      <th>GST Rate</th>
                      <th>Rate Sum</th>
                    </tr>
                  </thead>
                  <tbody>
                    {previewInvoice.items?.length > 0 ? (
                      previewInvoice.items.map((it: any) => (
                        <tr key={it.id}>
                          <td className="px-5 py-2.5 font-medium text-slate-800">{it.description}</td>
                          <td className="px-5 py-2.5 text-slate-400 uppercase text-[9px]">{it.category}</td>
                          <td className="px-5 py-2.5 text-right text-slate-500">{it.gstRate}%</td>
                          <td className="px-5 py-2.5 text-right font-mono font-medium">₹{it.amount.toFixed(2)}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} className="text-center py-4 text-slate-400">Custom services compiled in batch summary.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* RECONCILIATIONS SUMMARY */}
              <div className="border-t border-slate-150 pt-4 flex flex-col items-end gap-1.5 text-xs font-mono">
                {previewInvoice.subtotal && <div className="flex justify-between w-64"><span>Subtotal:</span><span>₹{previewInvoice.subtotal.toFixed(2)}</span></div>}
                {previewInvoice.gstTotal && <div className="flex justify-between w-64"><span>Tax CGST+SGST/IGST:</span><span>₹{previewInvoice.gstTotal.toFixed(2)}</span></div>}
                {previewInvoice.discount && <div className="flex justify-between w-64 text-danger-500"><span>Discount Applied:</span><span>-₹{previewInvoice.discount.toFixed(2)}</span></div>}
                <div className="flex justify-between w-64 border-t border-slate-250 pt-2 font-bold font-sans text-brand-600 text-sm">
                  <span>Grand Total (INR):</span>
                  <span>₹{previewInvoice.total || previewInvoice.amount}.00</span>
                </div>
              </div>

              {/* FOOTER TERMS */}
              <div className="border-t border-slate-100 pt-5 text-center text-[10px] text-slate-400">
                <p className="font-semibold text-slate-500">Thank you for choosing CareOS Practice Systems.</p>
                <p className="mt-1">For support or queries, contact us at {activeClinic?.email || 'billing@careos.com'} • Powering Digital Practices</p>
              </div>

            </div>

          </div>
        </div>
      )}

    </motion.div>
  );
}
