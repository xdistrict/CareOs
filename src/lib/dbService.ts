/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SystemNotification, UserRole } from '../types';
import { getSupabaseClient } from '../supabase/client';

export interface PatientEmergencyContact {
  name: string;
  phone: string;
  relationship: string;
}

export interface PatientMedicalInfo {
  allergies: string[];
  chronicDiseases: string[];
  pastMedicalHistory: string;
  pastSurgicalHistory: string;
  currentMedications: string;
  familyHistory: string;
  lifestyle: {
    smoking: 'Yes' | 'No';
    alcohol: 'Yes' | 'No';
    tobacco: 'Yes' | 'No';
    pregnancyStatus?: 'Yes' | 'No' | 'Not Applicable';
  };
}

export interface PatientSpecialtyData {
  dental?: {
    dentalChart?: { [toothNumber: string]: { status: string; notes: string } };
    toothHistory?: string;
    treatmentPlan?: string;
    xrays?: string[]; // image/scanned URLs
  };
  generalPhysician?: {
    vitals?: {
      bp?: string; // e.g. "120/80"
      pulse?: string; // e.g. "72"
      temp?: string; // e.g. "98.6"
      spo2?: string; // e.g. "98"
    };
    clinicalNotes?: string;
    diagnosis?: string;
  };
  physiotherapy?: {
    exercisePlan?: string;
    sessionNotes?: string;
    progressTracking?: string; // e.g. "80% mobility restored"
  };
  pathology?: {
    sampleHistory?: string;
    testReports?: string;
  };
  diagnosticCenter?: {
    imagingReports?: string;
  };
}

export interface PatientDocument {
  id: string;
  name: string;
  type: 'PDF' | 'Image' | 'Scanned Report' | 'Insurance Document' | 'Prescription' | 'Lab Report' | 'Invoice' | 'Consent Form';
  url: string;
  size: string;
  uploadedAt: string;
}

export interface PatientRecord {
  id: string;
  name: string;
  age: number;
  gender: string;
  phone: string;
  email: string;
  regNo: string;
  createdAt: string;
  
  // Extended Clinical & Administrative fields
  dob?: string; // YYYY-MM-DD
  alternatePhone?: string;
  address?: string;
  area?: string;
  city?: string;
  district?: string;
  state?: string;
  pinCode?: string;
  emergencyContact?: PatientEmergencyContact;
  bloodGroup?: string;
  height?: string; // in cm
  weight?: string; // in kg
  occupation?: string;
  nationality?: string;
  maritalStatus?: string;
  photoUrl?: string;
  govId?: string; // e.g. "Aadhar Card"
  hasInsurance?: 'Yes' | 'No';
  medicalAlerts?: string[];
  outstandingBalance?: number;
  status?: 'Active' | 'Inactive' | 'Deceased' | 'Transferred' | 'Blocked';
  isDeleted?: boolean;
  
  // Structured Medical and Lifestyle fields
  medicalInfo?: PatientMedicalInfo;
  
  // Dynamic specialty tabs structure
  specialtyData?: PatientSpecialtyData;
  
  // File attachments / records
  documents?: PatientDocument[];
  
  // Metric counts
  appointmentsCount?: number;
  prescriptionsCount?: number;
  labReportsCount?: number;
  tags?: string[];
}

export interface AppointmentRecord {
  id: string;
  patientId: string;
  patientName: string;
  patientPhone?: string;
  patientEmail?: string;
  doctorName: string;
  specialty?: string;
  date: string; // YYYY-MM-DD
  time: string; // e.g. "10:30 AM" or "10:30"
  status: 'Scheduled' | 'Completed' | 'Canceled' | 'In Progress' | 'No Show';
  reason?: string;
  notes?: string;
  duration?: number; // minutes
  fee?: number;
  paymentStatus?: 'Paid' | 'Unpaid' | 'Partially Paid';
}

export interface InvoiceRecord {
  id: string;
  patientId: string;
  patientName: string;
  amount: number;
  status: 'Paid' | 'Unpaid' | 'Partially Paid' | 'Voided' | 'Overdue';
  date: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  tax?: number;
  discount?: number;
  items: Array<{ name: string; quantity: number; price: number }>;
}

export interface PrescriptionRecord {
  id: string;
  patientId: string;
  patientName: string;
  doctorName: string;
  date: string; // YYYY-MM-DD
  medications: Array<{
    name: string;
    dosage: string; // e.g. "500mg"
    frequency: string; // e.g. "1-0-1" or "TID"
    duration: string; // e.g. "5 days"
    instructions?: string; // e.g. "After food"
  }>;
  instructions?: string;
  status?: 'Active' | 'Filled' | 'Expired' | 'Canceled';
}




export interface DiagnosticTestCatalogRecord {
  id: string;
  code: string;
  name: string;
  category: string;
  department: string;
  type: 'Pathology' | 'Imaging';
  sampleType?: string;
  price: number;
  isActive: boolean;
  parameters: Array<{ name: string; unit: string; referenceRange: string; }>;
  fastingRequired?: boolean;
  turnaroundTime?: string;
  isFavorite?: boolean;
  orderCount?: number;
}

const DEFAULT_DIAGNOSTIC_CATALOG: DiagnosticTestCatalogRecord[] = [
  {
    "id": "dt-hem-1",
    "code": "CBC",
    "name": "Complete Blood Count (CBC)",
    "category": "Hematology",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Whole Blood (EDTA)",
    "price": 350,
    "isActive": true,
    "parameters": [
      {
        "name": "Hemoglobin (Hb)",
        "unit": "g/dL",
        "referenceRange": "13.5 - 17.5"
      },
      {
        "name": "Total WBC Count",
        "unit": "cells/cumm",
        "referenceRange": "4000 - 11000"
      },
      {
        "name": "Platelet Count",
        "unit": "lacs/cumm",
        "referenceRange": "1.5 - 4.5"
      },
      {
        "name": "Reticulocyte Count",
        "unit": "%",
        "referenceRange": "0.5 - 1.5"
      }
    ]
  },
  {
    "id": "dt-hem-2",
    "code": "ESR",
    "name": "Erythrocyte Sedimentation Rate",
    "category": "Hematology",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Whole Blood (EDTA)",
    "price": 150,
    "isActive": true,
    "parameters": [
      {
        "name": "ESR",
        "unit": "mm/hr",
        "referenceRange": "0 - 15"
      }
    ]
  },
  {
    "id": "dt-hem-3",
    "code": "BG",
    "name": "Blood Group",
    "category": "Hematology",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Whole Blood",
    "price": 200,
    "isActive": true,
    "parameters": [
      {
        "name": "Blood Group",
        "unit": "",
        "referenceRange": "N/A"
      }
    ]
  },
  {
    "id": "dt-hem-4",
    "code": "COOMBS",
    "name": "Coombs Test",
    "category": "Hematology",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Whole Blood",
    "price": 400,
    "isActive": true,
    "parameters": [
      {
        "name": "Coombs",
        "unit": "",
        "referenceRange": "Negative"
      }
    ]
  },
  {
    "id": "dt-bio-1",
    "code": "FBS",
    "name": "Fasting Blood Sugar (FBS)",
    "category": "Biochemistry",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Plasma",
    "price": 100,
    "isActive": true,
    "parameters": [
      {
        "name": "Fasting Blood Sugar",
        "unit": "mg/dL",
        "referenceRange": "70 - 100"
      }
    ]
  },
  {
    "id": "dt-bio-2",
    "code": "PPBS",
    "name": "Post Prandial Blood Sugar",
    "category": "Biochemistry",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Plasma",
    "price": 100,
    "isActive": true,
    "parameters": [
      {
        "name": "PPBS",
        "unit": "mg/dL",
        "referenceRange": "< 140"
      }
    ]
  },
  {
    "id": "dt-bio-3",
    "code": "RBS",
    "name": "Random Blood Sugar",
    "category": "Biochemistry",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Plasma",
    "price": 100,
    "isActive": true,
    "parameters": [
      {
        "name": "RBS",
        "unit": "mg/dL",
        "referenceRange": "80 - 140"
      }
    ]
  },
  {
    "id": "dt-bio-4",
    "code": "HBA1C",
    "name": "HbA1c",
    "category": "Biochemistry",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Whole Blood",
    "price": 450,
    "isActive": true,
    "parameters": [
      {
        "name": "HbA1c",
        "unit": "%",
        "referenceRange": "4.0 - 5.6"
      }
    ]
  },
  {
    "id": "dt-bio-5",
    "code": "LIPID",
    "name": "Lipid Profile",
    "category": "Biochemistry",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 600,
    "isActive": true,
    "parameters": [
      {
        "name": "Total Cholesterol",
        "unit": "mg/dL",
        "referenceRange": "< 200"
      },
      {
        "name": "HDL",
        "unit": "mg/dL",
        "referenceRange": "> 40"
      },
      {
        "name": "LDL",
        "unit": "mg/dL",
        "referenceRange": "< 100"
      }
    ]
  },
  {
    "id": "dt-bio-6",
    "code": "LFT",
    "name": "Liver Function Test (LFT)",
    "category": "Biochemistry",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 700,
    "isActive": true,
    "parameters": [
      {
        "name": "Bilirubin Total",
        "unit": "mg/dL",
        "referenceRange": "0.2 - 1.2"
      },
      {
        "name": "SGOT (AST)",
        "unit": "U/L",
        "referenceRange": "< 40"
      },
      {
        "name": "SGPT (ALT)",
        "unit": "U/L",
        "referenceRange": "< 41"
      },
      {
        "name": "Albumin",
        "unit": "g/dL",
        "referenceRange": "3.5 - 5.5"
      },
      {
        "name": "Globulin",
        "unit": "g/dL",
        "referenceRange": "2.0 - 3.5"
      },
      {
        "name": "ALP",
        "unit": "U/L",
        "referenceRange": "40 - 129"
      },
      {
        "name": "GGT",
        "unit": "U/L",
        "referenceRange": "8 - 61"
      }
    ]
  },
  {
    "id": "dt-bio-7",
    "code": "RFT",
    "name": "Renal Function Test (RFT)",
    "category": "Biochemistry",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 650,
    "isActive": true,
    "parameters": [
      {
        "name": "Serum Creatinine",
        "unit": "mg/dL",
        "referenceRange": "0.6 - 1.2"
      },
      {
        "name": "Blood Urea",
        "unit": "mg/dL",
        "referenceRange": "15 - 40"
      },
      {
        "name": "Uric Acid",
        "unit": "mg/dL",
        "referenceRange": "3.5 - 7.2"
      }
    ]
  },
  {
    "id": "dt-bio-8",
    "code": "ELECTRO",
    "name": "Electrolytes (Na/K/Cl)",
    "category": "Biochemistry",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 400,
    "isActive": true,
    "parameters": [
      {
        "name": "Sodium",
        "unit": "mEq/L",
        "referenceRange": "135 - 145"
      },
      {
        "name": "Potassium",
        "unit": "mEq/L",
        "referenceRange": "3.5 - 5.1"
      },
      {
        "name": "Chloride",
        "unit": "mEq/L",
        "referenceRange": "98 - 107"
      }
    ]
  },
  {
    "id": "dt-bio-9",
    "code": "MIN",
    "name": "Calcium/Magnesium/Phosphorus",
    "category": "Biochemistry",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 500,
    "isActive": true,
    "parameters": [
      {
        "name": "Calcium",
        "unit": "mg/dL",
        "referenceRange": "8.5 - 10.5"
      },
      {
        "name": "Magnesium",
        "unit": "mg/dL",
        "referenceRange": "1.7 - 2.2"
      },
      {
        "name": "Phosphorus",
        "unit": "mg/dL",
        "referenceRange": "2.5 - 4.5"
      }
    ]
  },
  {
    "id": "dt-thy-1",
    "code": "TFT",
    "name": "Thyroid Function Test (TFT)",
    "category": "Thyroid",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 800,
    "isActive": true,
    "parameters": [
      {
        "name": "T3",
        "unit": "ng/dL",
        "referenceRange": "80 - 200"
      },
      {
        "name": "T4",
        "unit": "ug/dL",
        "referenceRange": "5.1 - 14.1"
      },
      {
        "name": "TSH",
        "unit": "uIU/mL",
        "referenceRange": "0.27 - 4.2"
      }
    ]
  },
  {
    "id": "dt-coa-1",
    "code": "PT",
    "name": "Prothrombin Time (PT/INR)",
    "category": "Coagulation",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Citrated Plasma",
    "price": 300,
    "isActive": true,
    "parameters": [
      {
        "name": "PT",
        "unit": "sec",
        "referenceRange": "11 - 15"
      },
      {
        "name": "INR",
        "unit": "",
        "referenceRange": "0.8 - 1.2"
      }
    ]
  },
  {
    "id": "dt-coa-2",
    "code": "APTT",
    "name": "APTT",
    "category": "Coagulation",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Citrated Plasma",
    "price": 400,
    "isActive": true,
    "parameters": [
      {
        "name": "APTT",
        "unit": "sec",
        "referenceRange": "25 - 35"
      }
    ]
  },
  {
    "id": "dt-coa-3",
    "code": "DDIMER",
    "name": "D-Dimer",
    "category": "Coagulation",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Citrated Plasma",
    "price": 1200,
    "isActive": true,
    "parameters": [
      {
        "name": "D-Dimer",
        "unit": "ng/mLFEU",
        "referenceRange": "< 500"
      }
    ]
  },
  {
    "id": "dt-new-1",
    "code": "PSMEAR",
    "name": "Peripheral Smear",
    "category": "Blood Tests - Routine",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Whole Blood",
    "price": 200,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-2",
    "code": "BGRH",
    "name": "Blood Group + Rh",
    "category": "Blood Tests - Routine",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Whole Blood (EDTA)",
    "price": 150,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-3",
    "code": "INS-F",
    "name": "Insulin (Fasting)",
    "category": "Diabetes Tests",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 600,
    "turnaroundTime": "24 Hours",
    "fastingRequired": true,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-4",
    "code": "INS-PP",
    "name": "Insulin (Post Meal)",
    "category": "Diabetes Tests",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 600,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-5",
    "code": "C-PEP",
    "name": "C-Peptide",
    "category": "Diabetes Tests",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 800,
    "turnaroundTime": "48 Hours",
    "fastingRequired": true,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-6",
    "code": "T3",
    "name": "T3",
    "category": "Thyroid Profile",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 250,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-7",
    "code": "T4",
    "name": "T4",
    "category": "Thyroid Profile",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 250,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-8",
    "code": "TSH",
    "name": "TSH",
    "category": "Thyroid Profile",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 300,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-9",
    "code": "FT3",
    "name": "Free T3 (FT3)",
    "category": "Thyroid Profile",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 400,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-10",
    "code": "FT4",
    "name": "Free T4 (FT4)",
    "category": "Thyroid Profile",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 400,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-11",
    "code": "ATPO",
    "name": "Anti-TPO",
    "category": "Thyroid Profile",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 1200,
    "turnaroundTime": "48 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-12",
    "code": "ATG",
    "name": "Anti-TG",
    "category": "Thyroid Profile",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 1200,
    "turnaroundTime": "48 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-13",
    "code": "TCHOL",
    "name": "Total Cholesterol",
    "category": "Lipid Profile",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 200,
    "turnaroundTime": "24 Hours",
    "fastingRequired": true,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-14",
    "code": "HDL",
    "name": "HDL",
    "category": "Lipid Profile",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 200,
    "turnaroundTime": "24 Hours",
    "fastingRequired": true,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-15",
    "code": "LDL",
    "name": "LDL",
    "category": "Lipid Profile",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 200,
    "turnaroundTime": "24 Hours",
    "fastingRequired": true,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-16",
    "code": "VLDL",
    "name": "VLDL",
    "category": "Lipid Profile",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 200,
    "turnaroundTime": "24 Hours",
    "fastingRequired": true,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-17",
    "code": "TG",
    "name": "Triglycerides",
    "category": "Lipid Profile",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 200,
    "turnaroundTime": "24 Hours",
    "fastingRequired": true,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-18",
    "code": "CHOL-RAT",
    "name": "Cholesterol Ratio",
    "category": "Lipid Profile",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 100,
    "turnaroundTime": "24 Hours",
    "fastingRequired": true,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-19",
    "code": "BIL-T",
    "name": "Bilirubin Total",
    "category": "Liver Function Test (LFT)",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 150,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-20",
    "code": "BIL-D",
    "name": "Bilirubin Direct",
    "category": "Liver Function Test (LFT)",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 150,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-21",
    "code": "BIL-I",
    "name": "Bilirubin Indirect",
    "category": "Liver Function Test (LFT)",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 150,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-22",
    "code": "SGOT",
    "name": "SGOT (AST)",
    "category": "Liver Function Test (LFT)",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 150,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-23",
    "code": "SGPT",
    "name": "SGPT (ALT)",
    "category": "Liver Function Test (LFT)",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 150,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-24",
    "code": "ALP",
    "name": "ALP",
    "category": "Liver Function Test (LFT)",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 150,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-25",
    "code": "GGT",
    "name": "GGT",
    "category": "Liver Function Test (LFT)",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 250,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-26",
    "code": "TPROT",
    "name": "Total Protein",
    "category": "Liver Function Test (LFT)",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 150,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-27",
    "code": "ALB",
    "name": "Albumin",
    "category": "Liver Function Test (LFT)",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 150,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-28",
    "code": "GLO",
    "name": "Globulin",
    "category": "Liver Function Test (LFT)",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 150,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-29",
    "code": "AGRAT",
    "name": "A:G Ratio",
    "category": "Liver Function Test (LFT)",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 100,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-30",
    "code": "UREA",
    "name": "Urea",
    "category": "Kidney Function Test (KFT/RFT)",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 150,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-31",
    "code": "CREAT",
    "name": "Creatinine",
    "category": "Kidney Function Test (KFT/RFT)",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 150,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-32",
    "code": "BUN",
    "name": "Blood Urea Nitrogen (BUN)",
    "category": "Kidney Function Test (KFT/RFT)",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 150,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-33",
    "code": "UA",
    "name": "Uric Acid",
    "category": "Kidney Function Test (KFT/RFT)",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 150,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-34",
    "code": "NA",
    "name": "Sodium",
    "category": "Kidney Function Test (KFT/RFT)",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 150,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-35",
    "code": "K",
    "name": "Potassium",
    "category": "Kidney Function Test (KFT/RFT)",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 150,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-36",
    "code": "CL",
    "name": "Chloride",
    "category": "Kidney Function Test (KFT/RFT)",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 150,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-37",
    "code": "CA",
    "name": "Calcium",
    "category": "Kidney Function Test (KFT/RFT)",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 150,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-38",
    "code": "PHOS",
    "name": "Phosphorus",
    "category": "Kidney Function Test (KFT/RFT)",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 150,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-39",
    "code": "VITD3",
    "name": "Vitamin D3",
    "category": "Vitamins & Minerals",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 1200,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-40",
    "code": "VITB12",
    "name": "Vitamin B12",
    "category": "Vitamins & Minerals",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 1000,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-41",
    "code": "FOL",
    "name": "Folate",
    "category": "Vitamins & Minerals",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 800,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-42",
    "code": "FE",
    "name": "Iron",
    "category": "Vitamins & Minerals",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 300,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-43",
    "code": "TIBC",
    "name": "TIBC",
    "category": "Vitamins & Minerals",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 350,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-44",
    "code": "FERR",
    "name": "Ferritin",
    "category": "Vitamins & Minerals",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 500,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-45",
    "code": "MG",
    "name": "Magnesium",
    "category": "Vitamins & Minerals",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 300,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-46",
    "code": "ZN",
    "name": "Zinc",
    "category": "Vitamins & Minerals",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 400,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-47",
    "code": "TROPI",
    "name": "Troponin I",
    "category": "Cardiac Tests",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 1200,
    "turnaroundTime": "4 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-48",
    "code": "TROPT",
    "name": "Troponin T",
    "category": "Cardiac Tests",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 1200,
    "turnaroundTime": "4 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-49",
    "code": "CKMB",
    "name": "CK-MB",
    "category": "Cardiac Tests",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 500,
    "turnaroundTime": "6 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-50",
    "code": "BNP",
    "name": "BNP",
    "category": "Cardiac Tests",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 1500,
    "turnaroundTime": "6 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-51",
    "code": "NT-PROBNP",
    "name": "NT-proBNP",
    "category": "Cardiac Tests",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 1800,
    "turnaroundTime": "6 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-52",
    "code": "CRP-C",
    "name": "CRP",
    "category": "Cardiac Tests",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 350,
    "turnaroundTime": "12 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-53",
    "code": "HS-CRP",
    "name": "hs-CRP",
    "category": "Cardiac Tests",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 500,
    "turnaroundTime": "12 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-54",
    "code": "HCY",
    "name": "Homocysteine",
    "category": "Cardiac Tests",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 900,
    "turnaroundTime": "24 Hours",
    "fastingRequired": true,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-55",
    "code": "CORT",
    "name": "Cortisol",
    "category": "Hormone Profile",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 600,
    "turnaroundTime": "24 Hours",
    "fastingRequired": true,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-56",
    "code": "PRL",
    "name": "Prolactin",
    "category": "Hormone Profile",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 500,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-57",
    "code": "FSH",
    "name": "FSH",
    "category": "Hormone Profile",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 500,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-58",
    "code": "LH",
    "name": "LH",
    "category": "Hormone Profile",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 500,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-59",
    "code": "TESTO",
    "name": "Testosterone",
    "category": "Hormone Profile",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 650,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-60",
    "code": "E2",
    "name": "Estrogen",
    "category": "Hormone Profile",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 650,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-61",
    "code": "PROG",
    "name": "Progesterone",
    "category": "Hormone Profile",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 550,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-62",
    "code": "AMH",
    "name": "AMH",
    "category": "Hormone Profile",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 1500,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-63",
    "code": "DENG-NS1",
    "name": "Dengue NS1",
    "category": "Infection Tests",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 600,
    "turnaroundTime": "12 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-64",
    "code": "DENG-IGG",
    "name": "Dengue IgG",
    "category": "Infection Tests",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 500,
    "turnaroundTime": "12 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-65",
    "code": "DENG-IGM",
    "name": "Dengue IgM",
    "category": "Infection Tests",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 500,
    "turnaroundTime": "12 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-66",
    "code": "MALARIA",
    "name": "Malaria",
    "category": "Infection Tests",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Whole Blood",
    "price": 200,
    "turnaroundTime": "12 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-67",
    "code": "WIDAL",
    "name": "Widal",
    "category": "Infection Tests",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 250,
    "turnaroundTime": "12 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-68",
    "code": "TYPHIDOT",
    "name": "Typhidot",
    "category": "Infection Tests",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 400,
    "turnaroundTime": "12 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-69",
    "code": "HEPA",
    "name": "Hepatitis A",
    "category": "Infection Tests",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 600,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-70",
    "code": "HEPB",
    "name": "Hepatitis B",
    "category": "Infection Tests",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 600,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-71",
    "code": "HEPC",
    "name": "Hepatitis C",
    "category": "Infection Tests",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 600,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-72",
    "code": "HIV",
    "name": "HIV 1 & 2",
    "category": "Infection Tests",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 500,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-73",
    "code": "VDRL",
    "name": "VDRL",
    "category": "Infection Tests",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 200,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-74",
    "code": "COVID-PCR",
    "name": "COVID RT-PCR",
    "category": "Infection Tests",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Swab",
    "price": 800,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-75",
    "code": "COVID-AB",
    "name": "COVID Antibody",
    "category": "Infection Tests",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 500,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-76",
    "code": "CRP-I",
    "name": "CRP",
    "category": "Infection Tests",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 350,
    "turnaroundTime": "12 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-77",
    "code": "PCT",
    "name": "Procalcitonin",
    "category": "Infection Tests",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 1800,
    "turnaroundTime": "12 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-78",
    "code": "UR-ROUTINE",
    "name": "Urine Routine",
    "category": "Urine Tests",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Urine",
    "price": 150,
    "turnaroundTime": "12 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-79",
    "code": "UR-MICRO",
    "name": "Urine Microscopy",
    "category": "Urine Tests",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Urine",
    "price": 100,
    "turnaroundTime": "12 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-80",
    "code": "UR-MALB",
    "name": "Urine Microalbumin",
    "category": "Urine Tests",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Urine",
    "price": 400,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-81",
    "code": "UR-CULT",
    "name": "Urine Culture",
    "category": "Urine Tests",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Urine",
    "price": 500,
    "turnaroundTime": "72 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-82",
    "code": "ST-ROUTINE",
    "name": "Stool Routine",
    "category": "Stool Tests",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Stool",
    "price": 150,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-83",
    "code": "ST-MICRO",
    "name": "Stool Microscopy",
    "category": "Stool Tests",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Stool",
    "price": 150,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-84",
    "code": "ST-CULT",
    "name": "Stool Culture",
    "category": "Stool Tests",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Stool",
    "price": 500,
    "turnaroundTime": "72 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-85",
    "code": "ST-OB",
    "name": "Occult Blood",
    "category": "Stool Tests",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Stool",
    "price": 200,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-86",
    "code": "CALP",
    "name": "Calprotectin",
    "category": "Stool Tests",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Stool",
    "price": 1500,
    "turnaroundTime": "48 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-87",
    "code": "PSA",
    "name": "PSA",
    "category": "Cancer Markers",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 800,
    "turnaroundTime": "48 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-88",
    "code": "CA125",
    "name": "CA-125",
    "category": "Cancer Markers",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 1000,
    "turnaroundTime": "48 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-89",
    "code": "CA153",
    "name": "CA-15.3",
    "category": "Cancer Markers",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 1200,
    "turnaroundTime": "48 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-90",
    "code": "CEA",
    "name": "CEA",
    "category": "Cancer Markers",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 900,
    "turnaroundTime": "48 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-91",
    "code": "AFP",
    "name": "AFP",
    "category": "Cancer Markers",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 900,
    "turnaroundTime": "48 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-92",
    "code": "ANA",
    "name": "ANA",
    "category": "Autoimmune Tests",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 700,
    "turnaroundTime": "48 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-93",
    "code": "ANTI-CCP",
    "name": "Anti-CCP",
    "category": "Autoimmune Tests",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 1200,
    "turnaroundTime": "48 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-94",
    "code": "RA-FACT",
    "name": "RA Factor",
    "category": "Autoimmune Tests",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 450,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-95",
    "code": "ASO",
    "name": "ASO Titer",
    "category": "Autoimmune Tests",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Serum",
    "price": 400,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-96",
    "code": "PKG-BASIC",
    "name": "Basic Health Checkup",
    "category": "Health Packages",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Multiple",
    "price": 1500,
    "turnaroundTime": "24 Hours",
    "fastingRequired": true,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-97",
    "code": "PKG-ADV",
    "name": "Advanced Health Checkup",
    "category": "Health Packages",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Multiple",
    "price": 3000,
    "turnaroundTime": "24 Hours",
    "fastingRequired": true,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-98",
    "code": "PKG-COMP",
    "name": "Comprehensive Health Checkup",
    "category": "Health Packages",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Multiple",
    "price": 5000,
    "turnaroundTime": "24 Hours",
    "fastingRequired": true,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-99",
    "code": "PKG-FULL",
    "name": "Full Body Checkup",
    "category": "Health Packages",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Multiple",
    "price": 8000,
    "turnaroundTime": "48 Hours",
    "fastingRequired": true,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-100",
    "code": "PKG-EXEC",
    "name": "Executive Health Checkup",
    "category": "Health Packages",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Multiple",
    "price": 12000,
    "turnaroundTime": "48 Hours",
    "fastingRequired": true,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-101",
    "code": "PRE-OP",
    "name": "Pre-Operative Panel",
    "category": "Pre-Operative Panel",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Multiple",
    "price": 2500,
    "turnaroundTime": "24 Hours",
    "fastingRequired": true,
    "isActive": true,
    "parameters": []
  },
  {
    "id": "dt-new-102",
    "code": "FEVER",
    "name": "Fever Panel",
    "category": "Fever Panel",
    "department": "Pathology",
    "type": "Pathology",
    "sampleType": "Multiple",
    "price": 3500,
    "turnaroundTime": "24 Hours",
    "fastingRequired": false,
    "isActive": true,
    "parameters": []
  }
];

async function syncDiagnosticCatalogBackground() {
  try {
    const supabase = await getSupabaseClient();
    if (!supabase) return;
    const clinicId = getClinicId();
    if (!clinicId) return;

    const { data, error } = await supabase.from('diagnostic_tests').select('*').eq('clinic_id', getUuidForId(clinicId));
    if (error || !data || data.length === 0) {
      // Seed if empty or missing table
      localStorage.setItem('careos-cache-diagnostic-catalog', JSON.stringify(DEFAULT_DIAGNOSTIC_CATALOG));
    } else {
      const mapped = data.map(d => ({
        id: d.id,
        code: d.code,
        name: d.name,
        category: d.category,
        department: d.department,
        type: d.type,
        sampleType: d.sample_type,
        price: d.price,
        isActive: d.is_active,
        parameters: d.parameters || []
      }));
      localStorage.setItem('careos-cache-diagnostic-catalog', JSON.stringify(mapped));
    }
  } catch (err) {
    console.warn('Could not sync diagnostic catalog from Supabase, using local cache.');
  }
}


export interface LabReportRecord {
  id: string;
  patientId: string;
  patientName: string;
  doctorName: string;
  testId?: string;
  testCode?: string;
  testName: string;
  category: string;
  type: 'Pathology' | 'Imaging';
  date: string;
  status: 'Ordered' | 'Scheduled' | 'Sample Collected' | 'In Progress' | 'Report Ready' | 'Completed';
  priority: 'Routine' | 'Urgent' | 'STAT';
  technician?: string;
  pathologist?: string;
  radiologist?: string;
  sampleType?: string;
  sampleCollectionTime?: string;
  sampleStatus?: string;
  clinicalIndication?: string;
  bodyPart?: string;
  contrast?: boolean;
  appointmentTime?: string;
  parameters?: Array<{ name: string; value: string; referenceRange: string; unit: string; status: 'Normal' | 'High' | 'Low' | 'Critical'; }>;
  findings?: string;
  impression?: string;
  notes?: string;
  pdfUrl?: string;
  dicomUrl?: string;
  digitalSignature?: string;
  verifiedBy?: string;
  qrCode?: string;
}

export interface InsuranceClaimRecord {
  id: string;
  patientId: string;
  patientName: string;
  invoiceNumber: string;
  provider: string;
  amount: number;
  status: 'Submitted' | 'Processing' | 'Approved' | 'Rejected' | 'Partially Approved';
  date: string; // YYYY-MM-DD
  policyNo?: string;
  approvedAmount?: number;
}

export interface AILogRecord {
  id: string;
  timestamp: string;
  category: string;
  prompt: string;
  response?: string;
  completion?: string;
  status: 'pending' | 'approved' | 'rejected';
  actionTaken?: string;
  patientId?: string;
}

export interface VoiceLogRecord {
  id: string;
  timestamp: string;
  durationSec?: number;
  transcript?: string;
  audioDurationSeconds?: number;
  language?: string;
  transcription?: string;
  type?: string;
  extractedParameters?: {
    patientName?: string;
    vitals?: { bp?: string; pulse?: number; temp?: number };
    diagnosis?: string;
    prescriptions?: Array<{ name: string; dosage: string; frequency: string }>;
  };
}

export interface UserAIPreferences {
  userId: string;
  preferredLanguage: string;
  voiceActivationEnabled: boolean;
  modelMode: 'live-gemini' | 'simulated';
  voiceFeedbackEnabled: boolean;
  systemPromptOverride?: string;
}

export interface PromptHistoryRecord {
  id: string;
  timestamp: string;
  prompt: string;
  count: number;
}

export interface ActivityRecord {
  id: string;
  type: 'patient_added' | 'appointment_booked' | 'invoice_created' | 'report_generated' | 'claim_submitted' | 'payment_received' | 'lab_result_updated';
  title: string;
  description: string;
  timestamp: string;
}

// Initial Mock Seed Data
const INITIAL_PATIENTS: PatientRecord[] = [
];

const INITIAL_APPOINTMENTS: AppointmentRecord[] = [
];

const INITIAL_INVOICES: InvoiceRecord[] = [
];

const INITIAL_PRESCRIPTIONS: PrescriptionRecord[] = [
];

const INITIAL_LAB_REPORTS: LabReportRecord[] = [
];

const INITIAL_CLAIMS: InsuranceClaimRecord[] = [
];

const INITIAL_ACTIVITIES: ActivityRecord[] = [
];

const INITIAL_NOTIFICATIONS: SystemNotification[] = [
];

// Cache metadata and background state
const lastFetched: { [key: string]: number } = {};
const FETCH_COOLDOWN = 15000; // 15 seconds network throttle

// Read active clinic context
const getClinicId = (): string => {
  try {
    const saved = localStorage.getItem('careos-clinic');
    if (saved) {
      const clinic = JSON.parse(saved);
      return clinic.id || '63310000-0000-0000-0000-000000000000';
    }
  } catch (e) {}
  return '63310000-0000-0000-0000-000000000000';
};

// Read active user profile
const getUserId = (): string => {
  try {
    const saved = localStorage.getItem('careos-user');
    if (saved) {
      const user = JSON.parse(saved);
      return user.id || '75320000-0000-0000-0000-000000000000';
    }
  } catch (e) {}
  return '75320000-0000-0000-0000-000000000000';
};

// Generate highly robust deterministic UUIDs from mock strings (FK compliant)
function getUuidForId(mockId: string): string {
  if (!mockId) return '00000000-0000-0000-0000-000000000000';
  if (mockId.length === 36) return mockId;
  
  const clean = String(mockId || '').replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
  let hex = '';
  for (let i = 0; i < clean.length; i++) {
    hex += clean.charCodeAt(i).toString(16);
  }
  hex = hex.padEnd(32, '0').substring(0, 32);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}

// Ensure doctor profile exists in clinic (prevents SQL FK errors)
async function getOrCreateDoctorId(supabase: any, clinicId: string, userId: string): Promise<string> {
  try {
    const { data: doc } = await supabase
      .from('doctors')
      .select('id')
      .eq('user_id', getUuidForId(userId))
      .maybeSingle();

    if (doc) return doc.id;

    const fallbackLic = `LIC-DR-${(userId || '').substring(0, 8).toUpperCase()}`;
    const { data: newDoc, error: insErr } = await supabase
      .from('doctors')
      .insert({
        id: getUuidForId(`dr-${userId}`),
        user_id: getUuidForId(userId),
        clinic_id: getUuidForId(clinicId),
        specialty: 'General Practice',
        license_number: fallbackLic,
        consultation_fee: 500.00
      })
      .select('id')
      .single();

    if (!insErr && newDoc) return newDoc.id;
  } catch (e) {
    console.warn('getOrCreateDoctorId exception:', e);
  }
  return getUuidForId(`dr-${userId}`);
}

// Helpers for mappings
const mapFrontendRoleToDb = (feRole: string): string => {
  switch (feRole) {
    case 'Admin': return 'super_admin';
    case 'Clinic Owner': return 'practice_owner';
    case 'Doctor': return 'doctor';
    case 'Receptionist': return 'receptionist';
    case 'Assistant': return 'assistant';
    case 'Lab Technician': return 'lab_technician';
    case 'Accountant': return 'accountant';
    default: return 'practice_owner';
  }
};

// MAPPERS: PatientRecord <-> patients row
function mapPatientToDb(p: PatientRecord, clinicId: string) {
  return {
    id: getUuidForId(p.id),
    clinic_id: getUuidForId(clinicId),
    full_name: p.name,
    gender: ['Male', 'Female', 'Other', 'Unknown'].includes(p.gender) ? p.gender : 'Unknown',
    date_of_birth: p.dob || '1990-01-01',
    phone: p.phone || '',
    email: p.email || '',
    address: p.address || '',
    emergency_contact_name: p.emergencyContact?.name || '',
    emergency_contact_phone: p.emergencyContact?.phone || '',
    blood_group: p.bloodGroup || '',
    allergies: p.medicalInfo?.allergies || [],
    medical_history: JSON.stringify({
      age: p.age,
      regNo: p.regNo,
      createdAt: p.createdAt,
      alternatePhone: p.alternatePhone,
      area: p.area,
      city: p.city,
      district: p.district,
      state: p.state,
      pinCode: p.pinCode,
      height: p.height,
      weight: p.weight,
      occupation: p.occupation,
      nationality: p.nationality,
      maritalStatus: p.maritalStatus,
      photoUrl: p.photoUrl,
      govId: p.govId,
      hasInsurance: p.hasInsurance,
      medicalAlerts: p.medicalAlerts,
      outstandingBalance: p.outstandingBalance,
      status: p.status,
      medicalInfo: p.medicalInfo,
      specialtyData: p.specialtyData,
      documents: p.documents,
      appointmentsCount: p.appointmentsCount,
      prescriptionsCount: p.prescriptionsCount,
      labReportsCount: p.labReportsCount,
      tags: p.tags,
    })
  };
}

function mapDbToPatient(row: any): PatientRecord {
  let extra: any = {};
  try {
    if (row.medical_history) {
      extra = typeof row.medical_history === 'string' ? JSON.parse(row.medical_history) : row.medical_history;
    }
  } catch (e) {}

  const { id, name, ...restExtra } = extra;
  return {
    age: extra.age || 35,
    gender: row.gender || 'Unknown',
    phone: row.phone || '',
    email: row.email || '',
    regNo: extra.regNo || `REG-2026-001`,
    createdAt: row.created_at || extra.createdAt || new Date().toISOString(),
    dob: row.date_of_birth || '',
    address: row.address || '',
    emergencyContact: {
      name: row.emergency_contact_name || '',
      phone: row.emergency_contact_phone || '',
      relationship: extra.emergencyContact?.relationship || 'Family'
    },
    bloodGroup: row.blood_group || '',
    medicalInfo: {
      allergies: row.allergies || [],
      chronicDiseases: extra.medicalInfo?.chronicDiseases || [],
      pastMedicalHistory: row.medical_history || '',
      pastSurgicalHistory: extra.medicalInfo?.pastSurgicalHistory || '',
      currentMedications: extra.medicalInfo?.currentMedications || '',
      familyHistory: extra.medicalInfo?.familyHistory || '',
      lifestyle: extra.medicalInfo?.lifestyle || { smoking: 'No', alcohol: 'No', tobacco: 'No' }
    },
    ...restExtra,
    id: row.id,
    name: row.full_name,
  };
}

// MAPPERS: AppointmentRecord <-> appointments row
function mapAppointmentToDb(a: AppointmentRecord, clinicId: string, doctorId: string) {
  return {
    id: getUuidForId(a.id),
    clinic_id: getUuidForId(clinicId),
    patient_id: getUuidForId(a.patientId),
    doctor_id: getUuidForId(doctorId),
    appointment_date: a.date,
    start_time: a.time,
    end_time: addMinutesToTime(a.time, a.duration || 15),
    status: mapFrontendStatusToDb(a.status),
    reason_for_visit: a.reason || '',
    notes: a.notes || '',
  };
}

function mapDbToAppointment(row: any): AppointmentRecord {
  return {
    id: row.id,
    patientId: row.patient_id,
    patientName: row.patients?.full_name || row.patient_name || 'Patient',
    patientPhone: row.patients?.phone || '',
    patientEmail: row.patients?.email || '',
    doctorName: row.doctors?.profiles?.full_name || row.doctor_name || 'Dr. Mercer',
    date: row.appointment_date,
    time: row.start_time,
    status: mapDbStatusToFrontend(row.status),
    reason: row.reason_for_visit || '',
    notes: row.notes || '',
    duration: 15,
  };
}

function addMinutesToTime(timeStr: string, minutes: number): string {
  try {
    const parts = String(timeStr || '').split(':');
    let hrs = parseInt(parts[0], 10);
    let mins = parseInt(parts[1], 10);
    mins += minutes;
    if (mins >= 60) {
      hrs += Math.floor(mins / 60);
      mins = mins % 60;
    }
    return `${String(hrs % 24).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
  } catch(e) {
    return '17:00';
  }
}

function mapFrontendStatusToDb(feStatus: string): string {
  const s = String(feStatus || '').toLowerCase();
  if (s.includes('schedule')) return 'scheduled';
  if (s.includes('complete')) return 'completed';
  if (s.includes('cancel')) return 'canceled';
  if (s.includes('progress')) return 'in-progress';
  if (s.includes('no show')) return 'no-show';
  return 'scheduled';
}

function mapDbStatusToFrontend(dbStatus: string): any {
  switch (dbStatus) {
    case 'scheduled': return 'Scheduled';
    case 'completed': return 'Completed';
    case 'canceled': return 'Canceled';
    case 'in-progress': return 'In Progress';
    case 'no-show': return 'No Show';
    default: return 'Scheduled';
  }
}

// MAPPERS: InvoiceRecord <-> invoices row
function mapInvoiceToDb(inv: InvoiceRecord, clinicId: string) {
  return {
    id: getUuidForId(inv.id),
    clinic_id: getUuidForId(clinicId),
    patient_id: getUuidForId(inv.patientId),
    invoice_number: inv.id,
    total_amount: inv.amount,
    tax_amount: inv.tax || 0,
    discount_amount: inv.discount || 0,
    due_date: inv.dueDate || inv.date,
    status: mapInvoiceStatusToDb(inv.status),
  };
}

function mapDbToInvoice(row: any): InvoiceRecord {
  return {
    id: row.invoice_number || row.id,
    patientId: row.patient_id,
    patientName: row.patients?.full_name || 'Patient',
    amount: Number(row.total_amount),
    status: mapDbInvoiceStatusToFrontend(row.status),
    date: row.created_at?.split('T')[0] || new Date().toISOString().split('T')[0],
    dueDate: row.due_date,
    tax: Number(row.tax_amount || 0),
    discount: Number(row.discount_amount || 0),
    items: [],
  };
}

function mapInvoiceStatusToDb(s: string): string {
  const l = String(s || '').toLowerCase();
  if (l === 'paid') return 'paid';
  if (l.includes('partial')) return 'partially_paid';
  if (l === 'unpaid') return 'unpaid';
  if (l === 'voided') return 'voided';
  if (l === 'overdue') return 'overdue';
  return 'unpaid';
}

function mapDbInvoiceStatusToFrontend(s: string): any {
  switch (s) {
    case 'paid': return 'Paid';
    case 'partially_paid': return 'Partially Paid';
    case 'unpaid': return 'Unpaid';
    case 'voided': return 'Voided';
    case 'overdue': return 'Overdue';
    default: return 'Unpaid';
  }
}

// MAPPERS: PrescriptionRecord <-> prescriptions row
function mapPrescriptionToDb(rx: PrescriptionRecord, clinicId: string, doctorId: string) {
  return {
    id: getUuidForId(rx.id),
    clinic_id: getUuidForId(clinicId),
    patient_id: getUuidForId(rx.patientId),
    doctor_id: getUuidForId(doctorId),
    medications: rx.medications,
    instructions: rx.instructions || '',
    status: rx.status?.toLowerCase() || 'active',
  };
}

function mapDbToPrescription(row: any): PrescriptionRecord {
  return {
    id: row.id,
    patientId: row.patient_id,
    patientName: row.patients?.full_name || 'Patient',
    doctorName: row.doctors?.profiles?.full_name || 'Dr. Mercer',
    date: row.created_at?.split('T')[0] || new Date().toISOString().split('T')[0],
    medications: Array.isArray(row.medications) ? row.medications : [],
    instructions: row.instructions || '',
    status: ((row.status ? String(row.status).charAt(0).toUpperCase() + String(row.status).slice(1) : '')) || 'Active',
  };
}

// MAPPERS: LabReportRecord <-> laboratory row
function mapLabReportToDb(rep: LabReportRecord, clinicId: string, doctorId: string) {
  return {
    id: getUuidForId(rep.id),
    clinic_id: getUuidForId(clinicId),
    patient_id: getUuidForId(rep.patientId),
    doctor_id: getUuidForId(doctorId),
    test_name: rep.testName,
    test_category: rep.category || 'Diagnostics',
    sample_status: mapSampleStatusToDb(rep.status),
    results: JSON.stringify({
      parameters: rep.parameters,
      notes: rep.notes,
      priority: rep.priority,
      technician: rep.technician,
      digitalSignature: rep.digitalSignature,
      verifiedBy: rep.verifiedBy,
    })
  };
}

function mapSampleStatusToDb(s: string): string {
  const l = String(s || '').toLowerCase();
  if (l === 'collected') return 'collected';
  if (l.includes('progress')) return 'in_progress';
  if (l === 'completed' || l === 'ready' || l === 'released' || l === 'verified') return 'completed';
  return 'not_collected';
}

function mapDbToLabReport(row: any): LabReportRecord {
  let extra: any = {};
  try {
    if (row.results) {
      extra = typeof row.results === 'string' ? JSON.parse(row.results) : row.results;
    }
  } catch(e) {}

  const { id, ...restExtra } = extra;
  return {
    patientId: row.patient_id,
    patientName: row.patients?.full_name || 'Patient',
    doctorName: row.doctors?.profiles?.full_name || 'Doctor',
    testName: row.test_name,
    category: row.test_category,
    date: row.created_at?.split('T')[0] || new Date().toISOString().split('T')[0],
    status: mapDbSampleStatusToFrontend(row.sample_status, extra),
    ...restExtra,
    id: row.id,
  };
}

function mapDbSampleStatusToFrontend(status: string, extra: any): any {
  if (status === 'completed') {
    if (extra.verifiedBy) return 'verified';
    if (extra.digitalSignature) return 'released';
    return 'ready';
  }
  if (status === 'in_progress') return 'pending';
  if (status === 'collected') return 'collected';
  return 'requested';
}

// MAPPERS: InsuranceClaimRecord <-> insurance_claims row
function mapClaimToDb(claim: InsuranceClaimRecord, clinicId: string, invoiceId: string) {
  return {
    id: getUuidForId(claim.id),
    clinic_id: getUuidForId(clinicId),
    patient_id: getUuidForId(claim.patientId),
    invoice_id: getUuidForId(invoiceId),
    insurance_provider: claim.provider,
    policy_number: claim.policyNo || 'POL-99999',
    claim_number: claim.id,
    claimed_amount: claim.amount,
    approved_amount: claim.approvedAmount || 0,
    status: mapClaimStatusToDb(claim.status),
  };
}

function mapClaimStatusToDb(s: string): string {
  const l = String(s || '').toLowerCase();
  if (l === 'approved') return 'approved';
  if (l === 'rejected') return 'rejected';
  if (l.includes('processing')) return 'processing';
  if (l.includes('partial')) return 'partially_approved';
  return 'submitted';
}

function mapDbToClaim(row: any): InsuranceClaimRecord {
  return {
    id: row.id,
    patientId: row.patient_id,
    patientName: row.patients?.full_name || 'Patient',
    invoiceNumber: row.invoices?.invoice_number || 'INV-001',
    provider: row.insurance_provider,
    amount: Number(row.claimed_amount),
    status: mapDbClaimStatusToFrontend(row.status),
    date: row.submitted_at?.split('T')[0] || new Date().toISOString().split('T')[0],
    policyNo: row.policy_number,
    approvedAmount: Number(row.approved_amount || 0),
  };
}

function mapDbClaimStatusToFrontend(s: string): any {
  switch (s) {
    case 'approved': return 'Approved';
    case 'rejected': return 'Rejected';
    case 'processing': return 'Processing';
    case 'partially_approved': return 'Partially Approved';
    default: return 'Submitted';
  }
}

// MAPPERS: Inventory <-> inventory table row
function mapInventoryToDb(item: any, clinicId: string) {
  return {
    id: getUuidForId(item.id),
    clinic_id: getUuidForId(clinicId),
    item_name: item.name,
    item_category: item.category,
    sku: item.batchNumber || item.id,
    quantity: item.quantity,
    reorder_level: item.minStock || 10,
    unit_price: item.unitPrice || 0,
    supplier_name: item.supplier || '',
  };
}

function mapDbToInventory(row: any): any {
  return {
    id: row.id,
    name: row.item_name,
    category: row.item_category,
    quantity: row.quantity,
    minStock: row.reorder_level,
    unitPrice: Number(row.unit_price),
    supplier: row.supplier_name || '',
    batchNumber: row.sku || '',
    status: row.quantity === 0 ? 'Out of Stock' : (row.quantity < row.reorder_level ? 'Low Stock' : 'In Stock'),
  };
}

// MAPPERS: AuditLog <-> audit_logs row
function mapAuditLogToDb(log: any) {
  return {
    id: getUuidForId(log.id),
    user_id: log.userId === 'anonymous' || log.userId === 'system' ? null : getUuidForId(log.userId),
    user_name: log.userName,
    user_role: mapFrontendRoleToDb(log.userRole),
    action: log.action,
    entity: log.entity,
    entity_id: log.entityId && log.entityId.length === 36 ? log.entityId : null,
    ip_address: log.ipAddress || '127.0.0.1',
    details: log.details,
    created_at: log.createdAt,
  };
}

function mapDbToAuditLog(row: any): any {
  return {
    id: row.id,
    userId: row.user_id || 'anonymous',
    userName: row.user_name || 'System',
    userRole: row.user_role || 'Clinic Owner',
    action: row.action,
    entity: row.entity,
    entityId: row.entity_id,
    ipAddress: row.ip_address || '127.0.0.1',
    details: row.details,
    createdAt: row.created_at,
  };
}


// BACKGROUND SYNC FUNCTIONS
async function syncPatientsBackground() {
  const now = Date.now();
  if (lastFetched['patients'] && now - lastFetched['patients'] < FETCH_COOLDOWN) return;
  lastFetched['patients'] = now;

  const supabase = await getSupabaseClient();
  if (!supabase) return;

  

  const clinicId = getClinicId();

  try {
    const { data, error } = await supabase
      .from('patients')
      .select('*')
      .eq('clinic_id', getUuidForId(clinicId));

    if (error) throw error;
    if (data) {
      if (data.length === 0) {
        // Automatically seed live patients table if empty
        const mapped = INITIAL_PATIENTS.map(p => mapPatientToDb(p, clinicId));
        if (mapped.length > 0) await supabase.from('patients').insert(mapped);
        localStorage.setItem('careos-cache-patients', JSON.stringify(INITIAL_PATIENTS));
        window.dispatchEvent(new Event('db-update'));
      } else {
        const mapped = data.map(mapDbToPatient);
        const localStr = localStorage.getItem('careos-cache-patients') || '[]';
        const remoteStr = JSON.stringify(mapped);
        if (localStr !== remoteStr) {
          localStorage.setItem('careos-cache-patients', remoteStr);
          window.dispatchEvent(new Event('db-update'));
        }
      }
    }
  } catch (err) {
    console.warn('Background sync patients skipped.');
  }
}

async function syncAppointmentsBackground() {
  const now = Date.now();
  if (lastFetched['appointments'] && now - lastFetched['appointments'] < FETCH_COOLDOWN) return;
  lastFetched['appointments'] = now;

  const supabase = await getSupabaseClient();
  if (!supabase) return;

  

  const clinicId = getClinicId();

  try {
    const { data, error } = await supabase
      .from('appointments')
      .select('*, patients(full_name, phone, email), doctors(profiles(full_name))')
      .eq('clinic_id', getUuidForId(clinicId));

    if (error) throw error;
    if (data) {
      if (data.length === 0) {
        // Ensure doctor profile exists before seeding appointments
        const doctorId = await getOrCreateDoctorId(supabase, clinicId, getUserId());
        const mapped = INITIAL_APPOINTMENTS.map(a => mapAppointmentToDb(a, clinicId, doctorId));
        if (mapped.length > 0) await supabase.from('appointments').insert(mapped);
        localStorage.setItem('careos-cache-appointments', JSON.stringify(INITIAL_APPOINTMENTS));
        window.dispatchEvent(new Event('db-update'));
      } else {
        const mapped = data.map(mapDbToAppointment);
        const localStr = localStorage.getItem('careos-cache-appointments') || '[]';
        const remoteStr = JSON.stringify(mapped);
        if (localStr !== remoteStr) {
          localStorage.setItem('careos-cache-appointments', remoteStr);
          window.dispatchEvent(new Event('db-update'));
        }
      }
    }
  } catch (err) {
    console.warn('Background sync appointments skipped.');
  }
}

async function syncInvoicesBackground() {
  const now = Date.now();
  if (lastFetched['invoices'] && now - lastFetched['invoices'] < FETCH_COOLDOWN) return;
  lastFetched['invoices'] = now;

  const supabase = await getSupabaseClient();
  if (!supabase) return;

  

  const clinicId = getClinicId();

  try {
    const { data, error } = await supabase
      .from('invoices')
      .select('*, patients(full_name)')
      .eq('clinic_id', getUuidForId(clinicId));

    if (error) throw error;
    if (data) {
      if (data.length === 0) {
        const mapped = INITIAL_INVOICES.map(i => mapInvoiceToDb(i, clinicId));
        if (mapped.length > 0) await supabase.from('invoices').insert(mapped);
        localStorage.setItem('careos-cache-invoices', JSON.stringify(INITIAL_INVOICES));
        window.dispatchEvent(new Event('db-update'));
      } else {
        const mapped = data.map(mapDbToInvoice);
        const localStr = localStorage.getItem('careos-cache-invoices') || '[]';
        const remoteStr = JSON.stringify(mapped);
        if (localStr !== remoteStr) {
          localStorage.setItem('careos-cache-invoices', remoteStr);
          window.dispatchEvent(new Event('db-update'));
        }
      }
    }
  } catch (err) {
    console.warn('Background sync invoices skipped.');
  }
}

async function syncPrescriptionsBackground() {
  const now = Date.now();
  if (lastFetched['prescriptions'] && now - lastFetched['prescriptions'] < FETCH_COOLDOWN) return;
  lastFetched['prescriptions'] = now;

  const supabase = await getSupabaseClient();
  if (!supabase) return;

  

  const clinicId = getClinicId();

  try {
    const { data, error } = await supabase
      .from('prescriptions')
      .select('*, patients(full_name), doctors(profiles(full_name))')
      .eq('clinic_id', getUuidForId(clinicId));

    if (error) throw error;
    if (data) {
      if (data.length === 0) {
        const doctorId = await getOrCreateDoctorId(supabase, clinicId, getUserId());
        const mapped = INITIAL_PRESCRIPTIONS.map(r => mapPrescriptionToDb(r, clinicId, doctorId));
        if (mapped.length > 0) await supabase.from('prescriptions').insert(mapped);
        localStorage.setItem('careos-cache-prescriptions', JSON.stringify(INITIAL_PRESCRIPTIONS));
        window.dispatchEvent(new Event('db-update'));
      } else {
        const mapped = data.map(mapDbToPrescription);
        const localStr = localStorage.getItem('careos-cache-prescriptions') || '[]';
        const remoteStr = JSON.stringify(mapped);
        if (localStr !== remoteStr) {
          localStorage.setItem('careos-cache-prescriptions', remoteStr);
          window.dispatchEvent(new Event('db-update'));
        }
      }
    }
  } catch (err) {
    console.warn('Background sync prescriptions skipped.');
  }
}

async function syncLabReportsBackground() {
  const now = Date.now();
  if (lastFetched['labreports'] && now - lastFetched['labreports'] < FETCH_COOLDOWN) return;
  lastFetched['labreports'] = now;

  const supabase = await getSupabaseClient();
  if (!supabase) return;

  

  const clinicId = getClinicId();

  try {
    const { data, error } = await supabase
      .from('laboratory')
      .select('*, patients(full_name), doctors(profiles(full_name))')
      .eq('clinic_id', getUuidForId(clinicId));

    if (error) throw error;
    if (data) {
      if (data.length === 0) {
        const doctorId = await getOrCreateDoctorId(supabase, clinicId, getUserId());
        const mapped = INITIAL_LAB_REPORTS.map(r => mapLabReportToDb(r, clinicId, doctorId));
        if (mapped.length > 0) await supabase.from('laboratory').insert(mapped);
        localStorage.setItem('careos-cache-labreports', JSON.stringify(INITIAL_LAB_REPORTS));
        window.dispatchEvent(new Event('db-update'));
      } else {
        const mapped = data.map(mapDbToLabReport);
        const localStr = localStorage.getItem('careos-cache-labreports') || '[]';
        const remoteStr = JSON.stringify(mapped);
        if (localStr !== remoteStr) {
          localStorage.setItem('careos-cache-labreports', remoteStr);
          window.dispatchEvent(new Event('db-update'));
        }
      }
    }
  } catch (err) {
    console.warn('Background sync lab reports skipped.');
  }
}

async function syncClaimsBackground() {
  const now = Date.now();
  if (lastFetched['claims'] && now - lastFetched['claims'] < FETCH_COOLDOWN) return;
  lastFetched['claims'] = now;

  const supabase = await getSupabaseClient();
  if (!supabase) return;

  

  const clinicId = getClinicId();

  try {
    const { data, error } = await supabase
      .from('insurance_claims')
      .select('*, patients(full_name), invoices(invoice_number)')
      .eq('clinic_id', getUuidForId(clinicId));

    if (error) throw error;
    if (data) {
      if (data.length === 0) {
        // Create matching invoice context before seeding claims
        const { data: dbInvs } = await supabase.from('invoices').select('id, invoice_number').eq('clinic_id', getUuidForId(clinicId));
        const mapped = INITIAL_CLAIMS.map(claim => {
          const invId = dbInvs?.find(inv => inv.invoice_number === claim.invoiceNumber)?.id || getUuidForId(claim.invoiceNumber);
          return mapClaimToDb(claim, clinicId, invId);
        });
        if (mapped.length > 0) await supabase.from('insurance_claims').insert(mapped);
        localStorage.setItem('careos-cache-claims', JSON.stringify(INITIAL_CLAIMS));
        window.dispatchEvent(new Event('db-update'));
      } else {
        const mapped = data.map(mapDbToClaim);
        const localStr = localStorage.getItem('careos-cache-claims') || '[]';
        const remoteStr = JSON.stringify(mapped);
        if (localStr !== remoteStr) {
          localStorage.setItem('careos-cache-claims', remoteStr);
          window.dispatchEvent(new Event('db-update'));
        }
      }
    }
  } catch (err) {
    console.warn('Background sync claims skipped.');
  }
}

async function pushInventoryToSupabase() {
  const supabase = await getSupabaseClient();
  if (!supabase) return;

  

  const clinicId = getClinicId();

  try {
    const itemsStr = localStorage.getItem('careos-cache-inventory');
    if (!itemsStr) return;

    const items = JSON.parse(itemsStr);
    const mapped = items.map((item: any) => mapInventoryToDb(item, clinicId));

    if (mapped.length === 0) return;
    const { error } = await supabase.from('inventory').upsert(mapped);
    if (error) console.warn('Background sync upsert inventory skipped.');
  } catch (err) {
    console.warn('pushInventoryToSupabase error:', err);
  }
}

async function syncInventoryBackground() {
  const now = Date.now();
  if (lastFetched['inventory'] && now - lastFetched['inventory'] < FETCH_COOLDOWN) return;
  lastFetched['inventory'] = now;

  const supabase = await getSupabaseClient();
  if (!supabase) return;

  

  const clinicId = getClinicId();

  try {
    const { data, error } = await supabase
      .from('inventory')
      .select('*')
      .eq('clinic_id', getUuidForId(clinicId));

    if (error) throw error;
    if (data) {
      if (data.length > 0) {
        const mapped = data.map(mapDbToInventory);
        localStorage.setItem('careos-cache-inventory', JSON.stringify(mapped));
        window.dispatchEvent(new Event('db-update'));
      }
    }
  } catch (err) {
    console.warn('Background sync inventory skipped.');
  }
}

async function pushLabReportsToSupabase() {
  const supabase = await getSupabaseClient();
  if (!supabase) return;

  

  const clinicId = getClinicId();

  try {
    const reportsStr = localStorage.getItem('careos-cache-labreports');
    if (!reportsStr) return;

    const reports = JSON.parse(reportsStr);
    const doctorId = await getOrCreateDoctorId(supabase, clinicId, getUserId());
    const mapped = reports.map((rep: any) => mapLabReportToDb(rep, clinicId, doctorId));

    if (mapped.length === 0) return;
    const { error } = await supabase.from('laboratory').upsert(mapped);
    if (error) console.warn('Background sync upsert laboratory skipped.');
  } catch (err) {
    console.warn('pushLabReportsToSupabase error:', err);
  }
}


// MAIN EXPORTED SIMULATION ENGINE WITH TRANSPARENT BACKEND SYNCHRONIZATION
export const dbService = {
  getPatients(): PatientRecord[] {
    syncPatientsBackground();
    syncInventoryBackground();
    const data = localStorage.getItem('careos-cache-patients');
    if (!data) {
      localStorage.setItem('careos-cache-patients', JSON.stringify(INITIAL_PATIENTS));
      return INITIAL_PATIENTS;
    }
    return JSON.parse(data);
  },

  addPatient(patient: Omit<PatientRecord, 'id' | 'createdAt' | 'regNo'>): PatientRecord {
    const patients = this.getPatients();
    const regNo = `REG-2026-0${patients.length + 1}`;
    const newPatient: PatientRecord = {
      ...patient,
      id: `pat-${Date.now()}`,
      regNo,
      createdAt: new Date().toISOString(),
      status: patient.status || 'Active',
      tags: patient.tags || [],
      documents: patient.documents || [],
      medicalInfo: patient.medicalInfo || {
        allergies: [],
        chronicDiseases: [],
        pastMedicalHistory: '',
        pastSurgicalHistory: '',
        currentMedications: '',
        familyHistory: '',
        lifestyle: { smoking: 'No', alcohol: 'No', tobacco: 'No', pregnancyStatus: 'Not Applicable' }
      },
      specialtyData: patient.specialtyData || {}
    };
    patients.unshift(newPatient);
    localStorage.setItem('careos-cache-patients', JSON.stringify(patients));
    this.addActivity('patient_added', 'Patient Registered', `${newPatient.name} registered successfully. Reg No: ${regNo}`);
    this.triggerUpdate();

    // Push to live Supabase asynchronously in background
    (async () => {
      const supabase = await getSupabaseClient();
      if (supabase) {
        try {
          const clinicId = getClinicId();
          const row = mapPatientToDb(newPatient, clinicId);
          await supabase.from('patients').insert(row);
        } catch (err) {
          console.warn('Background sync insert patient skipped.');
        }
      }
    })();

    return newPatient;
  },

  updatePatient(updated: PatientRecord): PatientRecord {
    const patients = this.getPatients();
    const index = patients.findIndex(p => p.id === updated.id);
    if (index !== -1) {
      patients[index] = { ...patients[index], ...updated };
      localStorage.setItem('careos-cache-patients', JSON.stringify(patients));
      this.addActivity('patient_added', 'Patient Profile Updated', `Clinical record for ${updated.name} (Reg: ${updated.regNo}) was modified.`);
      this.triggerUpdate();

      // Push update to live Supabase asynchronously in background
      (async () => {
        const supabase = await getSupabaseClient();
        if (supabase) {
          try {
            const clinicId = getClinicId();
            const row = mapPatientToDb(updated, clinicId);
            await supabase.from('patients').upsert(row);

            // If clinical SOAP notes are modified, write to the clinical_records table
            const gp = updated.specialtyData?.generalPhysician;
            if (gp && (gp.clinicalNotes || gp.diagnosis)) {
              const doctorId = await getOrCreateDoctorId(supabase, clinicId, getUserId());
              await supabase.from('clinical_records').insert({
                id: getUuidForId(`rec-${updated.id}-${Date.now()}`),
                clinic_id: getUuidForId(clinicId),
                patient_id: getUuidForId(updated.id),
                doctor_id: getUuidForId(doctorId),
                symptoms: updated.medicalInfo?.pastMedicalHistory || 'Routine Consultation',
                diagnosis: gp.diagnosis || 'General Checkup',
                vitals: gp.vitals || null,
                treatment_plan: updated.medicalInfo?.currentMedications || gp.clinicalNotes,
                notes: gp.clinicalNotes || ''
              });
            }
          } catch (err) {
            console.warn('Failed to update patient in Supabase:', err);
          }
        }
      })();

      return patients[index];
    }
    throw new Error('Patient not found');
  },

  deletePatient(id: string): void {
    const patients = this.getPatients();
    const updated = patients.map(p => p.id === id ? { ...p, isDeleted: true } : p);
    localStorage.setItem('careos-cache-patients', JSON.stringify(updated));
    const patient = patients.find(p => p.id === id);
    if (patient) {
      this.addActivity('patient_added', 'Patient Deleted', `Clinical record for ${patient.name} was soft-deleted.`);
    }
    this.triggerUpdate();
  },

  restorePatient(id: string): void {
    const patients = this.getPatients();
    const updated = patients.map(p => p.id === id ? { ...p, isDeleted: false } : p);
    localStorage.setItem('careos-cache-patients', JSON.stringify(updated));
    const patient = patients.find(p => p.id === id);
    if (patient) {
      this.addActivity('patient_added', 'Patient Restored', `Clinical record for ${patient.name} was restored.`);
    }
    this.triggerUpdate();
  },

  getAppointments(): AppointmentRecord[] {
    syncAppointmentsBackground();
    const data = localStorage.getItem('careos-cache-appointments');
    if (!data) {
      localStorage.setItem('careos-cache-appointments', JSON.stringify(INITIAL_APPOINTMENTS));
      return INITIAL_APPOINTMENTS;
    }
    return JSON.parse(data);
  },

  addAppointment(apt: Omit<AppointmentRecord, 'id'>): AppointmentRecord {
    const appointments = this.getAppointments();
    const newApt: AppointmentRecord = {
      ...apt,
      id: `apt-${Date.now()}`,
    };
    appointments.push(newApt);
    localStorage.setItem('careos-cache-appointments', JSON.stringify(appointments));
    this.addActivity('appointment_booked', 'Appointment Booked', `${newApt.patientName} scheduled with ${newApt.doctorName} at ${newApt.time}.`);
    this.addNotification('Appointment Scheduled', `${newApt.patientName} is scheduled with ${newApt.doctorName} on ${newApt.date}.`, 'success', 'appointment');
    this.triggerUpdate();

    // Push to live Supabase asynchronously in background
    (async () => {
      const supabase = await getSupabaseClient();
      if (supabase) {
        try {
          const clinicId = getClinicId();
          const doctorId = await getOrCreateDoctorId(supabase, clinicId, getUserId());
          const row = mapAppointmentToDb(newApt, clinicId, doctorId);
          await supabase.from('appointments').insert(row);
        } catch (err) {
          console.warn('Background sync save appointment skipped.');
        }
      }
    })();

    return newApt;
  },

  updateAppointmentStatus(id: string, status: AppointmentRecord['status']): void {
    const appointments = this.getAppointments();
    const index = appointments.findIndex(a => a.id === id);
    if (index !== -1) {
      appointments[index].status = status;
      localStorage.setItem('careos-cache-appointments', JSON.stringify(appointments));
      this.triggerUpdate();

      // Push to live Supabase asynchronously in background
      (async () => {
        const supabase = await getSupabaseClient();
        if (supabase) {
          try {
            await supabase
              .from('appointments')
              .update({ status: mapFrontendStatusToDb(status) })
              .eq('id', getUuidForId(id));
          } catch (err) {
            console.warn('Failed to update appointment status in Supabase:', err);
          }
        }
      })();
    }
  },

  getInvoices(): InvoiceRecord[] {
    syncInvoicesBackground();
    const data = localStorage.getItem('careos-cache-invoices');
    if (!data) {
      localStorage.setItem('careos-cache-invoices', JSON.stringify(INITIAL_INVOICES));
      return INITIAL_INVOICES;
    }
    return JSON.parse(data);
  },

  addInvoice(invoice: Omit<InvoiceRecord, 'id' | 'date'>): InvoiceRecord {
    const invoices = this.getInvoices();
    const id = `INV-2026-0${invoices.length + 1}`;
    const newInv: InvoiceRecord = {
      ...invoice,
      id,
      date: new Date().toISOString().split('T')[0],
    };
    invoices.unshift(newInv);
    localStorage.setItem('careos-cache-invoices', JSON.stringify(invoices));
    this.addActivity('invoice_created', 'Invoice Finalized', `Invoice ${id} for ₹${newInv.amount} finalized for ${newInv.patientName}.`);
    this.addNotification('Invoice Finalized', `Invoice ${id} for ₹${newInv.amount} finalized for ${newInv.patientName}.`, 'info', 'billing');
    this.triggerUpdate();

    // Push to live Supabase asynchronously in background
    (async () => {
      const supabase = await getSupabaseClient();
      if (supabase) {
        try {
          const clinicId = getClinicId();
          const row = mapInvoiceToDb(newInv, clinicId);
          await supabase.from('invoices').insert(row);
        } catch (err) {
          console.warn('Background sync save invoice skipped.');
        }
      }
    })();

    return newInv;
  },

  getPrescriptions(): PrescriptionRecord[] {
    syncPrescriptionsBackground();
    const data = localStorage.getItem('careos-cache-prescriptions');
    if (!data) {
      localStorage.setItem('careos-cache-prescriptions', JSON.stringify(INITIAL_PRESCRIPTIONS));
      return INITIAL_PRESCRIPTIONS;
    }
    return JSON.parse(data);
  },

  addPrescription(rx: Omit<PrescriptionRecord, 'id' | 'date'>): PrescriptionRecord {
    const rxs = this.getPrescriptions();
    const id = `RX-2026-0${rxs.length + 1}`;
    const newRx: PrescriptionRecord = {
      ...rx,
      id,
      date: new Date().toISOString().split('T')[0],
    };
    rxs.unshift(newRx);
    localStorage.setItem('careos-cache-prescriptions', JSON.stringify(rxs));
    this.addActivity('report_generated', 'Prescription Written', `Prescription ${id} written for ${newRx.patientName} by ${newRx.doctorName}.`);
    this.addNotification('New Prescription', `Dr. ${newRx.doctorName} finalized prescription for ${newRx.patientName}.`, 'success', 'system');
    this.triggerUpdate();

    // Push to live Supabase asynchronously in background
    (async () => {
      const supabase = await getSupabaseClient();
      if (supabase) {
        try {
          const clinicId = getClinicId();
          const doctorId = await getOrCreateDoctorId(supabase, clinicId, getUserId());
          const row = mapPrescriptionToDb(newRx, clinicId, doctorId);
          await supabase.from('prescriptions').insert(row);
        } catch (err) {
          console.warn('Background sync save prescription skipped.');
        }
      }
    })();

    return newRx;
  },

  
  getDiagnosticCatalog(): DiagnosticTestCatalogRecord[] {
    syncDiagnosticCatalogBackground();
    const data = localStorage.getItem('careos-cache-diagnostic-catalog');
    if (!data) {
      localStorage.setItem('careos-cache-diagnostic-catalog', JSON.stringify(DEFAULT_DIAGNOSTIC_CATALOG));
      return DEFAULT_DIAGNOSTIC_CATALOG;
    }
    return JSON.parse(data);
  },

  addDiagnosticTest(test: Omit<DiagnosticTestCatalogRecord, 'id'>): DiagnosticTestCatalogRecord {
    const catalog = this.getDiagnosticCatalog();
    const newTest: DiagnosticTestCatalogRecord = {
      ...test,
      id: `dt-${Date.now()}`
    };
    catalog.push(newTest);
    localStorage.setItem('careos-cache-diagnostic-catalog', JSON.stringify(catalog));
    this.triggerUpdate();
    return newTest;
  },

  updateDiagnosticTest(id: string, test: Partial<DiagnosticTestCatalogRecord>) {
    const catalog = this.getDiagnosticCatalog();
    const idx = catalog.findIndex(t => t.id === id);
    if (idx !== -1) {
      catalog[idx] = { ...catalog[idx], ...test };
      localStorage.setItem('careos-cache-diagnostic-catalog', JSON.stringify(catalog));
      this.triggerUpdate();
    }
  },

  getLabReports(): LabReportRecord[] {
    syncLabReportsBackground();
    const data = localStorage.getItem('careos-cache-labreports');
    if (!data) {
      localStorage.setItem('careos-cache-labreports', JSON.stringify(INITIAL_LAB_REPORTS));
      return INITIAL_LAB_REPORTS;
    }
    return JSON.parse(data);
  },

  addLabReport(report: Omit<LabReportRecord, 'id' | 'date'>): LabReportRecord {
    const reports = this.getLabReports();
    const id = `LAB-2026-0${reports.length + 1}`;
    const newRep: LabReportRecord = {
      ...report,
      id,
      date: new Date().toISOString().split('T')[0],
    };
    reports.unshift(newRep);
    localStorage.setItem('careos-cache-labreports', JSON.stringify(reports));
    this.addActivity('report_generated', 'Lab Order Added', `Diagnostics lab test "${newRep.testName}" ordered for ${newRep.patientName}.`);
    this.addNotification('Diagnostics Ordered', `New test "${newRep.testName}" created for ${newRep.patientName}.`, 'info', 'lab');
    this.triggerUpdate();

    // Push to live Supabase asynchronously in background
    (async () => {
      const supabase = await getSupabaseClient();
      if (supabase) {
        try {
          const clinicId = getClinicId();
          const doctorId = await getOrCreateDoctorId(supabase, clinicId, getUserId());
          const row = mapLabReportToDb(newRep, clinicId, doctorId);
          await supabase.from('laboratory').insert(row);
        } catch (err) {
          console.warn('Background sync save laboratory report skipped.');
        }
      }
    })();

    return newRep;
  },

  getClaims(): InsuranceClaimRecord[] {
    syncClaimsBackground();
    const data = localStorage.getItem('careos-cache-claims');
    if (!data) {
      localStorage.setItem('careos-cache-claims', JSON.stringify(INITIAL_CLAIMS));
      return INITIAL_CLAIMS;
    }
    return JSON.parse(data);
  },

  addClaim(claim: Omit<InsuranceClaimRecord, 'id' | 'date'>): InsuranceClaimRecord {
    const claims = this.getClaims();
    const id = `CLM-2026-0${claims.length + 1}`;
    const newClaim: InsuranceClaimRecord = {
      ...claim,
      id,
      date: new Date().toISOString().split('T')[0],
    };
    claims.unshift(newClaim);
    localStorage.setItem('careos-cache-claims', JSON.stringify(claims));
    this.addActivity('claim_submitted', 'Insurance Claim Submitted', `Claim ${id} of ₹${newClaim.amount} submitted to ${newClaim.provider}.`);
    this.addNotification('Insurance Claim Sent', `Claim ${id} for ₹${newClaim.amount} sent to ${newClaim.provider}.`, 'info', 'billing');
    this.triggerUpdate();

    // Push to live Supabase asynchronously in background
    (async () => {
      const supabase = await getSupabaseClient();
      if (supabase) {
        try {
          const clinicId = getClinicId();
          const { data: dbInvs } = await supabase.from('invoices').select('id, invoice_number').eq('clinic_id', getUuidForId(clinicId));
          const invId = dbInvs?.find(inv => inv.invoice_number === newClaim.invoiceNumber)?.id || getUuidForId(newClaim.invoiceNumber);
          const row = mapClaimToDb(newClaim, clinicId, invId);
          await supabase.from('insurance_claims').insert(row);
        } catch (err) {
          console.warn('Background sync save insurance claim skipped.');
        }
      }
    })();

    return newClaim;
  },

  getActivities(): ActivityRecord[] {
    const data = localStorage.getItem('careos-cache-activities');
    if (!data) {
      localStorage.setItem('careos-cache-activities', JSON.stringify(INITIAL_ACTIVITIES));
      return INITIAL_ACTIVITIES;
    }
    return JSON.parse(data);
  },

  addActivity(type: ActivityRecord['type'], title: string, description: string): void {
    const activities = this.getActivities();
    const newActivity: ActivityRecord = {
      id: `act-${Date.now()}`,
      type,
      title,
      description,
      timestamp: new Date().toISOString(),
    };
    activities.unshift(newActivity);
    if (activities.length > 30) activities.pop();
    localStorage.setItem('careos-cache-activities', JSON.stringify(activities));

    // Push to live Supabase audit_logs table asynchronously in background
    (async () => {
      const supabase = await getSupabaseClient();
      if (supabase) {
        try {
          const log = {
            id: `log-${Date.now()}`,
            userId: getUserId(),
            userName: 'Active Practitioner',
            userRole: 'Doctor' as const,
            action: String(type || '').toUpperCase(),
            entity: 'Clinical Ledger',
            details: `${title}: ${description}`,
            createdAt: new Date().toISOString()
          };
          const row = mapAuditLogToDb(log);
          await supabase.from('audit_logs').insert(row);
        } catch (err) {
          console.warn('Background sync write audit log skipped.');
        }
      }
    })();
  },

  getNotifications(): SystemNotification[] {
    const data = localStorage.getItem('careos-cache-notifications');
    if (!data) {
      localStorage.setItem('careos-cache-notifications', JSON.stringify(INITIAL_NOTIFICATIONS));
      return INITIAL_NOTIFICATIONS;
    }
    return JSON.parse(data);
  },

  addNotification(title: string, message: string, type: SystemNotification['type'], category: SystemNotification['category']): SystemNotification {
    const notifications = this.getNotifications();
    const newNotif: SystemNotification = {
      id: `n-${Date.now()}`,
      title,
      message,
      type,
      category,
      read: false,
      createdAt: new Date().toISOString(),
    };
    notifications.unshift(newNotif);
    localStorage.setItem('careos-cache-notifications', JSON.stringify(notifications));
    this.triggerUpdate();

    // Push to live Supabase notifications table asynchronously in background
    (async () => {
      const supabase = await getSupabaseClient();
      if (supabase) {
        try {
          const clinicId = getClinicId();
          await supabase.from('notifications').insert({
            id: getUuidForId(newNotif.id),
            clinic_id: getUuidForId(clinicId),
            title: newNotif.title,
            message: newNotif.message,
            type: newNotif.type,
            category: newNotif.category,
            read: false
          });
        } catch (err) {
          console.warn('Background sync save notification skipped.');
        }
      }
    })();

    return newNotif;
  },

  markNotificationRead(id: string): void {
    const notifications = this.getNotifications();
    const index = notifications.findIndex(n => n.id === id);
    if (index !== -1) {
      notifications[index].read = true;
      localStorage.setItem('careos-cache-notifications', JSON.stringify(notifications));
      this.triggerUpdate();

      // Push update to live Supabase asynchronously in background
      (async () => {
        const supabase = await getSupabaseClient();
        if (supabase) {
          try {
            await supabase
              .from('notifications')
              .update({ read: true })
              .eq('id', getUuidForId(id));
          } catch (err) {
            console.warn('Failed to mark notification read in Supabase:', err);
          }
        }
      })();
    }
  },

  markAllNotificationsRead(): void {
    const notifications = this.getNotifications();
    const updated = notifications.map(n => ({ ...n, read: true }));
    localStorage.setItem('careos-cache-notifications', JSON.stringify(updated));
    this.triggerUpdate();

    // Push update to live Supabase asynchronously in background
    (async () => {
      const supabase = await getSupabaseClient();
      if (supabase) {
        try {
          const clinicId = getClinicId();
          await supabase
            .from('notifications')
            .update({ read: true })
            .eq('clinic_id', getUuidForId(clinicId));
        } catch (err) {
          console.warn('Failed to mark all notifications read in Supabase:', err);
        }
      }
    })();
  },

  clearAllNotifications(): void {
    localStorage.setItem('careos-cache-notifications', JSON.stringify([]));
    this.triggerUpdate();

    // Push delete to live Supabase asynchronously in background
    (async () => {
      const supabase = await getSupabaseClient();
      if (supabase) {
        try {
          const clinicId = getClinicId();
          await supabase
            .from('notifications')
            .delete()
            .eq('clinic_id', getUuidForId(clinicId));
        } catch (err) {
          console.warn('Failed to clear notifications in Supabase:', err);
        }
      }
    })();
  },

  getAILogs(): AILogRecord[] {
    const data = localStorage.getItem('careos-cache-ailogs');
    if (!data) {
      localStorage.setItem('careos-cache-ailogs', JSON.stringify([]));
      return [];
    }
    return JSON.parse(data);
  },

  addAILog(log: Omit<AILogRecord, 'id' | 'timestamp' | 'status'>): AILogRecord {
    const logs = this.getAILogs();
    const newLog: AILogRecord = {
      ...log,
      id: `ai-${Date.now()}`,
      timestamp: new Date().toISOString(),
      status: 'pending'
    };
    logs.unshift(newLog);
    localStorage.setItem('careos-cache-ailogs', JSON.stringify(logs));
    this.triggerUpdate();
    return newLog;
  },

  updateAILogStatus(id: string, status: 'approved' | 'rejected', actionTaken?: string): void {
    const logs = this.getAILogs();
    const index = logs.findIndex(l => l.id === id);
    if (index !== -1) {
      logs[index].status = status;
      if (actionTaken) {
        logs[index].actionTaken = actionTaken;
      }
      localStorage.setItem('careos-cache-ailogs', JSON.stringify(logs));
      
      this.addActivity(
        'report_generated', 
        `AI Suggestion ${status === 'approved' ? 'Confirmed' : 'Dismissed'}`, 
        `AI suggestion for "${logs[index].category}" was ${status} by user.`
      );
      
      this.triggerUpdate();
    }
  },

  getVoiceLogs(): VoiceLogRecord[] {
    const data = localStorage.getItem('careos-cache-voicelogs');
    if (!data) {
      localStorage.setItem('careos-cache-voicelogs', JSON.stringify([]));
      return [];
    }
    return JSON.parse(data);
  },

  addVoiceLog(log: Omit<VoiceLogRecord, 'id' | 'timestamp'>): VoiceLogRecord {
    const logs = this.getVoiceLogs();
    const newLog: VoiceLogRecord = {
      ...log,
      id: `voice-${Date.now()}`,
      timestamp: new Date().toISOString()
    };
    logs.unshift(newLog);
    localStorage.setItem('careos-cache-voicelogs', JSON.stringify(logs));
    this.triggerUpdate();
    return newLog;
  },

  getAIPreferences(userId: string): UserAIPreferences {
    const data = localStorage.getItem(`careos-cache-aiprefs-${userId}`);
    if (!data) {
      const defaultPrefs: UserAIPreferences = {
        userId,
        preferredLanguage: 'en',
        voiceActivationEnabled: false,
        modelMode: 'simulated',
        voiceFeedbackEnabled: true
      };
      localStorage.setItem(`careos-cache-aiprefs-${userId}`, JSON.stringify(defaultPrefs));
      return defaultPrefs;
    }
    return JSON.parse(data);
  },

  updateAIPreferences(prefs: UserAIPreferences): void {
    localStorage.setItem(`careos-cache-aiprefs-${prefs.userId}`, JSON.stringify(prefs));
    this.triggerUpdate();
  },

  getPromptHistory(): PromptHistoryRecord[] {
    const data = localStorage.getItem('careos-cache-prompthistory');
    if (!data) {
      const initialHistory: PromptHistoryRecord[] = [];
      localStorage.setItem('careos-cache-prompthistory', JSON.stringify(initialHistory));
      return initialHistory;
    }
    return JSON.parse(data);
  },

  addPromptHistory(prompt: string): void {
    const history = this.getPromptHistory();
    const existing = history.find(h => h.String(prompt || '').toLowerCase() === String(prompt || '').toLowerCase().trim());
    if (existing) {
      existing.count += 1;
      existing.timestamp = new Date().toISOString();
    } else {
      history.unshift({
        id: `ph-${Date.now()}`,
        timestamp: new Date().toISOString(),
        prompt: String(prompt || '').trim(),
        count: 1
      });
    }
    localStorage.setItem('careos-cache-prompthistory', JSON.stringify(history));
    this.triggerUpdate();
  },

  triggerUpdate() {
    window.dispatchEvent(new Event('db-update'));
    // Flush inventory and laboratory reports to Supabase in background
    (async () => {
      await pushInventoryToSupabase();
      await pushLabReportsToSupabase();
    })();
  }
};
