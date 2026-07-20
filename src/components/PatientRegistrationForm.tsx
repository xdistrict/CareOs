/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, Save, UserPlus, FileText, AlertTriangle } from 'lucide-react';
import { dbService, PatientRecord } from '../lib/dbService';
import { useToast } from '../contexts/ToastContext';
import { useAuth } from '../contexts/AuthContext';

interface PatientRegistrationFormProps {
  onClose: () => void;
  onSuccess: (newPatient: PatientRecord) => void;
  editPatient?: PatientRecord; // If editing an existing patient
}

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
  'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Delhi', 'Puducherry'
];

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=150&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=150&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop'
];

export default function PatientRegistrationForm({ onClose, onSuccess, editPatient }: PatientRegistrationFormProps) {
  const { showToast } = useToast();
  const { user, logAction } = useAuth();

  // Basic Details
  const [name, setName] = useState(editPatient?.name || '');
  const [gender, setGender] = useState(editPatient?.gender || 'Male');
  const [dob, setDob] = useState(editPatient?.dob || '1990-01-01');
  const [phone, setPhone] = useState(editPatient?.phone || '');
  const [alternatePhone, setAlternatePhone] = useState(editPatient?.alternatePhone || '');
  const [email, setEmail] = useState(editPatient?.email || '');
  
  // Location
  const [address, setAddress] = useState(editPatient?.address || '');
  const [area, setArea] = useState(editPatient?.area || '');
  const [city, setCity] = useState(editPatient?.city || '');
  const [district, setDistrict] = useState(editPatient?.district || '');
  const [state, setState] = useState(editPatient?.state || 'Karnataka');
  const [pinCode, setPinCode] = useState(editPatient?.pinCode || '');

  // Emergency Contact
  const [ecName, setEcName] = useState(editPatient?.emergencyContact?.name || '');
  const [ecPhone, setEcPhone] = useState(editPatient?.emergencyContact?.phone || '');
  const [ecRelation, setEcRelation] = useState(editPatient?.emergencyContact?.relationship || '');

  // Physical/Clinical
  const [bloodGroup, setBloodGroup] = useState(editPatient?.bloodGroup || 'B+');
  const [height, setHeight] = useState(editPatient?.height || '');
  const [weight, setWeight] = useState(editPatient?.weight || '');
  const [occupation, setOccupation] = useState(editPatient?.occupation || '');
  const [nationality, setNationality] = useState(editPatient?.nationality || 'Indian');
  const [maritalStatus, setMaritalStatus] = useState(editPatient?.maritalStatus || 'Single');
  const [photoUrl, setPhotoUrl] = useState(editPatient?.photoUrl || PRESET_AVATARS[0]);
  const [govId, setGovId] = useState(editPatient?.govId || '');
  const [hasInsurance, setHasInsurance] = useState<'Yes' | 'No'>(editPatient?.hasInsurance || 'No');
  
  // Custom Status & Tags
  const [status, setStatus] = useState<PatientRecord['status']>(editPatient?.status || 'Active');
  const [selectedTags, setSelectedTags] = useState<string[]>(editPatient?.tags || []);

  const availableTags = [
    'Diabetic', 'Hypertension', 'Senior Citizen', 'Pregnant', 'VIP', 
    'Chronic Patient', 'Insurance Patient', 'High Risk'
  ];

  // Auto calculate age
  const calculateAge = (dateString: string) => {
    if (!dateString) return 0;
    const today = new Date();
    const birthDate = new Date(dateString);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return Math.max(0, age);
  };

  const handleTagToggle = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter(t => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // RBAC Validation
    if (editPatient) {
      if (!['Admin', 'Clinic Owner', 'Doctor', 'Receptionist', 'Assistant'].includes(user?.role || '')) {
        showToast('Access Denied', 'error', 'Your role is not authorized to edit patient profiles.');
        return;
      }
    } else {
      if (!['Admin', 'Clinic Owner', 'Doctor', 'Receptionist', 'Assistant'].includes(user?.role || '')) {
        showToast('Access Denied', 'error', 'Your role is not authorized to register patients.');
        return;
      }
    }

    if (!String(name || '').trim()) {
      showToast('Validation Error', 'error', 'Full Name is required.');
      return;
    }
    if (!String(phone || '').trim()) {
      showToast('Validation Error', 'error', 'Mobile Number is required.');
      return;
    }

    const age = calculateAge(dob);

    const patientData: Omit<PatientRecord, 'id' | 'createdAt' | 'regNo'> = {
      name,
      age,
      gender,
      phone,
      alternatePhone,
      email: email || `${String(name || '').toLowerCase().replace(/\s+/g, '')}@example.com`,
      dob,
      address,
      area,
      city,
      district,
      state,
      pinCode,
      emergencyContact: {
        name: ecName,
        phone: ecPhone,
        relationship: ecRelation
      },
      bloodGroup,
      height,
      weight,
      occupation,
      nationality,
      maritalStatus,
      photoUrl,
      govId,
      hasInsurance,
      status,
      tags: selectedTags,
      outstandingBalance: editPatient?.outstandingBalance || 0,
      medicalAlerts: editPatient?.medicalAlerts || (selectedTags.includes('High Risk') ? ['High Risk Consultation Required'] : []),
      medicalInfo: editPatient?.medicalInfo || {
        allergies: [],
        chronicDiseases: [],
        pastMedicalHistory: '',
        pastSurgicalHistory: '',
        currentMedications: '',
        familyHistory: '',
        lifestyle: {
          smoking: 'No',
          alcohol: 'No',
          tobacco: 'No',
          pregnancyStatus: gender === 'Female' && selectedTags.includes('Pregnant') ? 'Yes' : 'No'
        }
      },
      specialtyData: editPatient?.specialtyData || {},
      documents: editPatient?.documents || []
    };

    try {
      if (editPatient) {
        const updated = dbService.updatePatient({
          ...editPatient,
          ...patientData,
          age // Recalculate
        });
        logAction('PATIENT_UPDATE', 'Patient', `Updated profile of ${updated.name} (${updated.regNo})`, updated.id);
        showToast('Success', 'success', `Patient profile for ${updated.name} updated successfully.`);
        onSuccess(updated);
      } else {
        const created = dbService.addPatient(patientData);
        logAction('PATIENT_CREATE', 'Patient', `Registered new patient ${created.name} (${created.regNo})`, created.id);
        showToast('Success', 'success', `New patient ${created.name} registered under Registration: ${created.regNo}`);
        onSuccess(created);
      }
    } catch (err: any) {
      showToast('Error', 'error', err.message || 'Action failed');
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 shadow-xl overflow-hidden font-sans">
      <div className="flex justify-between items-center px-6 py-4 bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-brand-50 dark:bg-brand-950 text-brand-600 dark:text-brand-400 rounded-xl">
            <UserPlus className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 tracking-tight dark:text-white text-base">
              {editPatient ? 'Modify Clinical Patient Record' : 'Register New Clinic Patient'}
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {editPatient ? `Editing file: ${editPatient.regNo}` : 'All inputs are optimized for rapid health records setup'}
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg transition-colors cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <form onSubmit={handleFormSubmit} className="p-6 overflow-y-auto max-h-[75vh] space-y-6">
        {/* Avatars */}
        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
            Select Patient Illustration/Photo
          </label>
          <div className="flex flex-wrap gap-3 items-center">
            {PRESET_AVATARS.map((avatar, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setPhotoUrl(avatar)}
                className={`relative rounded-full h-12 w-12 overflow-hidden border-2 transition-all cursor-pointer ${
                  photoUrl === avatar ? 'border-brand-600 scale-110 shadow-md ring-2 ring-brand-100 dark:ring-brand-950' : 'border-transparent opacity-70 hover:opacity-100'
                }`}
              >
                <img src={avatar} alt="Avatar Selection" className="h-full w-full object-cover" />
              </button>
            ))}
            <div className="text-[10px] text-slate-400 dark:text-slate-500 max-w-xs font-mono">
              Presets prevent loading slow, unvalidated local high-res image files.
            </div>
          </div>
        </div>

        {/* Section: Patient Identity */}
        <div className="space-y-4">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-100 border-b border-slate-200/60 dark:border-slate-800/60 pb-1 flex items-center gap-1.5">
            <FileText className="h-3.5 w-3.5" /> 1. Patient Identity & Contact
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 tracking-tight">
                Full Name <span className="text-danger-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Rahul Sharma"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200/60 dark:border-slate-700/60 rounded-lg bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-white text-sm focus:ring-1 focus:ring-slate-400 focus:border-slate-400 dark:focus:ring-slate-600 dark:focus:border-slate-600 outline-none backdrop-blur-sm transition-all placeholder-slate-400 font-sans"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 tracking-tight">
                Gender
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200/60 dark:border-slate-700/60 rounded-lg bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-white text-sm focus:ring-1 focus:ring-slate-400 focus:border-slate-400 dark:focus:ring-slate-600 dark:focus:border-slate-600 outline-none backdrop-blur-sm transition-all placeholder-slate-400 font-sans"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Non-binary">Non-binary</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 tracking-tight">
                Date of Birth
              </label>
              <input
                type="date"
                required
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200/60 dark:border-slate-700/60 rounded-lg bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-white text-sm focus:ring-1 focus:ring-slate-400 focus:border-slate-400 dark:focus:ring-slate-600 dark:focus:border-slate-600 outline-none backdrop-blur-sm transition-all placeholder-slate-400 font-sans"
              />
              <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">
                Age: {calculateAge(dob)} years old (calculated)
              </span>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 tracking-tight">
                Mobile Number (Primary) <span className="text-danger-500">*</span>
              </label>
              <input
                type="tel"
                required
                placeholder="e.g. +91 98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200/60 dark:border-slate-700/60 rounded-lg bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-white text-sm focus:ring-1 focus:ring-slate-400 focus:border-slate-400 dark:focus:ring-slate-600 dark:focus:border-slate-600 outline-none backdrop-blur-sm transition-all placeholder-slate-400 font-sans"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 tracking-tight">
                Alternate Mobile Number
              </label>
              <input
                type="tel"
                placeholder="e.g. +91 91234 56789"
                value={alternatePhone}
                onChange={(e) => setAlternatePhone(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200/60 dark:border-slate-700/60 rounded-lg bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-white text-sm focus:ring-1 focus:ring-slate-400 focus:border-slate-400 dark:focus:ring-slate-600 dark:focus:border-slate-600 outline-none backdrop-blur-sm transition-all placeholder-slate-400 font-sans"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 tracking-tight">
                Email Address
              </label>
              <input
                type="email"
                placeholder="e.g. rahul.sharma@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200/60 dark:border-slate-700/60 rounded-lg bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-white text-sm focus:ring-1 focus:ring-slate-400 focus:border-slate-400 dark:focus:ring-slate-600 dark:focus:border-slate-600 outline-none backdrop-blur-sm transition-all placeholder-slate-400 font-sans"
              />
            </div>
          </div>
        </div>

        {/* Section: Residence Address */}
        <div className="space-y-4">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-100 border-b border-slate-200/60 dark:border-slate-800/60 pb-1 flex items-center gap-1.5">
            <FileText className="h-3.5 w-3.5" /> 2. Address & Residency Details
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-3">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 tracking-tight">
                Street Address / House No / Landmark
              </label>
              <input
                type="text"
                placeholder="e.g. Flat No 12B, Windsor Heights, Bannerghatta Road"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200/60 dark:border-slate-700/60 rounded-lg bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-white text-sm focus:ring-1 focus:ring-slate-400 focus:border-slate-400 dark:focus:ring-slate-600 dark:focus:border-slate-600 outline-none backdrop-blur-sm transition-all placeholder-slate-400 font-sans"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 tracking-tight">
                Area / Locality
              </label>
              <input
                type="text"
                placeholder="e.g. Jayanagar 5th Block"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200/60 dark:border-slate-700/60 rounded-lg bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-white text-sm focus:ring-1 focus:ring-slate-400 focus:border-slate-400 dark:focus:ring-slate-600 dark:focus:border-slate-600 outline-none backdrop-blur-sm transition-all placeholder-slate-400 font-sans"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 tracking-tight">
                City
              </label>
              <input
                type="text"
                placeholder="e.g. Bengaluru"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200/60 dark:border-slate-700/60 rounded-lg bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-white text-sm focus:ring-1 focus:ring-slate-400 focus:border-slate-400 dark:focus:ring-slate-600 dark:focus:border-slate-600 outline-none backdrop-blur-sm transition-all placeholder-slate-400 font-sans"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 tracking-tight">
                District
              </label>
              <input
                type="text"
                placeholder="e.g. Bengaluru Urban"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200/60 dark:border-slate-700/60 rounded-lg bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-white text-sm focus:ring-1 focus:ring-slate-400 focus:border-slate-400 dark:focus:ring-slate-600 dark:focus:border-slate-600 outline-none backdrop-blur-sm transition-all placeholder-slate-400 font-sans"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 tracking-tight">
                State
              </label>
              <select
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200/60 dark:border-slate-700/60 rounded-lg bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-white text-sm focus:ring-1 focus:ring-slate-400 focus:border-slate-400 dark:focus:ring-slate-600 dark:focus:border-slate-600 outline-none backdrop-blur-sm transition-all placeholder-slate-400 font-sans"
              >
                {INDIAN_STATES.map(st => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 tracking-tight">
                PIN Code
              </label>
              <input
                type="text"
                placeholder="e.g. 560041"
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200/60 dark:border-slate-700/60 rounded-lg bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-white text-sm focus:ring-1 focus:ring-slate-400 focus:border-slate-400 dark:focus:ring-slate-600 dark:focus:border-slate-600 outline-none backdrop-blur-sm transition-all placeholder-slate-400 font-sans"
              />
            </div>
          </div>
        </div>

        {/* Section: Emergency Contact */}
        <div className="space-y-4">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-100 border-b border-slate-200/60 dark:border-slate-800/60 pb-1 flex items-center gap-1.5">
            <FileText className="h-3.5 w-3.5" /> 3. Emergency Contact Details
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 tracking-tight">
                Contact Full Name
              </label>
              <input
                type="text"
                placeholder="e.g. Sunita Sharma"
                value={ecName}
                onChange={(e) => setEcName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200/60 dark:border-slate-700/60 rounded-lg bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-white text-sm focus:ring-1 focus:ring-slate-400 focus:border-slate-400 dark:focus:ring-slate-600 dark:focus:border-slate-600 outline-none backdrop-blur-sm transition-all placeholder-slate-400 font-sans"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 tracking-tight">
                Contact Phone
              </label>
              <input
                type="tel"
                placeholder="e.g. +91 99000 11223"
                value={ecPhone}
                onChange={(e) => setEcPhone(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200/60 dark:border-slate-700/60 rounded-lg bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-white text-sm focus:ring-1 focus:ring-slate-400 focus:border-slate-400 dark:focus:ring-slate-600 dark:focus:border-slate-600 outline-none backdrop-blur-sm transition-all placeholder-slate-400 font-sans"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 tracking-tight">
                Relationship
              </label>
              <input
                type="text"
                placeholder="e.g. Spouse / Mother / Brother"
                value={ecRelation}
                onChange={(e) => setEcRelation(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200/60 dark:border-slate-700/60 rounded-lg bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-white text-sm focus:ring-1 focus:ring-slate-400 focus:border-slate-400 dark:focus:ring-slate-600 dark:focus:border-slate-600 outline-none backdrop-blur-sm transition-all placeholder-slate-400 font-sans"
              />
            </div>
          </div>
        </div>

        {/* Section: Medical Info & Attributes */}
        <div className="space-y-4">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-100 border-b border-slate-200/60 dark:border-slate-800/60 pb-1 flex items-center gap-1.5">
            <FileText className="h-3.5 w-3.5" /> 4. Physical & Administrative Attributes
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 tracking-tight">
                Blood Group
              </label>
              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200/60 dark:border-slate-700/60 rounded-lg bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-white text-sm focus:ring-1 focus:ring-slate-400 focus:border-slate-400 dark:focus:ring-slate-600 dark:focus:border-slate-600 outline-none backdrop-blur-sm transition-all placeholder-slate-400 font-sans"
              >
                {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(bg => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 tracking-tight">
                Height (cm)
              </label>
              <input
                type="number"
                placeholder="e.g. 172"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200/60 dark:border-slate-700/60 rounded-lg bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-white text-sm focus:ring-1 focus:ring-slate-400 focus:border-slate-400 dark:focus:ring-slate-600 dark:focus:border-slate-600 outline-none backdrop-blur-sm transition-all placeholder-slate-400 font-sans"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 tracking-tight">
                Weight (kg)
              </label>
              <input
                type="number"
                placeholder="e.g. 68"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200/60 dark:border-slate-700/60 rounded-lg bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-white text-sm focus:ring-1 focus:ring-slate-400 focus:border-slate-400 dark:focus:ring-slate-600 dark:focus:border-slate-600 outline-none backdrop-blur-sm transition-all placeholder-slate-400 font-sans"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 tracking-tight">
                Government ID No (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. AADHAAR / PAN Number"
                value={govId}
                onChange={(e) => setGovId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200/60 dark:border-slate-700/60 rounded-lg bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-white text-sm focus:ring-1 focus:ring-slate-400 focus:border-slate-400 dark:focus:ring-slate-600 dark:focus:border-slate-600 outline-none backdrop-blur-sm transition-all placeholder-slate-400 font-sans"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 tracking-tight">
                Marital Status
              </label>
              <select
                value={maritalStatus}
                onChange={(e) => setMaritalStatus(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200/60 dark:border-slate-700/60 rounded-lg bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-white text-sm focus:ring-1 focus:ring-slate-400 focus:border-slate-400 dark:focus:ring-slate-600 dark:focus:border-slate-600 outline-none backdrop-blur-sm transition-all placeholder-slate-400 font-sans"
              >
                <option value="Single">Single</option>
                <option value="Married">Married</option>
                <option value="Divorced">Divorced</option>
                <option value="Widowed">Widowed</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 tracking-tight">
                Nationality
              </label>
              <input
                type="text"
                placeholder="e.g. Indian"
                value={nationality}
                onChange={(e) => setNationality(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200/60 dark:border-slate-700/60 rounded-lg bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-white text-sm focus:ring-1 focus:ring-slate-400 focus:border-slate-400 dark:focus:ring-slate-600 dark:focus:border-slate-600 outline-none backdrop-blur-sm transition-all placeholder-slate-400 font-sans"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 tracking-tight">
                Insurance Available
              </label>
              <select
                value={hasInsurance}
                onChange={(e) => setHasInsurance(e.target.value as 'Yes' | 'No')}
                className="w-full px-3 py-2 border border-slate-200/60 dark:border-slate-700/60 rounded-lg bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-white text-sm focus:ring-1 focus:ring-slate-400 focus:border-slate-400 dark:focus:ring-slate-600 dark:focus:border-slate-600 outline-none backdrop-blur-sm transition-all placeholder-slate-400 font-sans"
              >
                <option value="No">No (Self Pay)</option>
                <option value="Yes">Yes (Third Party Policy)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 tracking-tight">
                Occupation
              </label>
              <input
                type="text"
                placeholder="e.g. Business Analyst"
                value={occupation}
                onChange={(e) => setOccupation(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200/60 dark:border-slate-700/60 rounded-lg bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-white text-sm focus:ring-1 focus:ring-slate-400 focus:border-slate-400 dark:focus:ring-slate-600 dark:focus:border-slate-600 outline-none backdrop-blur-sm transition-all placeholder-slate-400 font-sans"
              />
            </div>
          </div>
        </div>

        {/* Section: Clinical Status & Tags */}
        <div className="space-y-4">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-100 border-b border-slate-200/60 dark:border-slate-800/60 pb-1 flex items-center gap-1.5">
            <FileText className="h-3.5 w-3.5" /> 5. Clinical Tags & Status
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 tracking-tight">
                Patient Active Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as PatientRecord['status'])}
                className="w-full px-3 py-2 border border-slate-200/60 dark:border-slate-700/60 rounded-lg bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-white text-sm focus:ring-1 focus:ring-slate-400 focus:border-slate-400 dark:focus:ring-slate-600 dark:focus:border-slate-600 outline-none backdrop-blur-sm transition-all placeholder-slate-400 font-sans"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Deceased">Deceased</option>
                <option value="Transferred">Transferred</option>
                <option value="Blocked">Blocked</option>
              </select>
            </div>

            <div className="md:col-span-3">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 tracking-tight.5">
                Apply Custom Clinical Tags
              </label>
              <div className="flex flex-wrap gap-2">
                {availableTags.map(tag => {
                  const isSelected = selectedTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => handleTagToggle(tag)}
                      className={`px-5 py-2.5 rounded-xl text-[11px] font-medium border transition-colors cursor-pointer ${
                        isSelected 
                          ? 'bg-brand-50 dark:bg-brand-950 border-brand-300 dark:border-brand-900 text-brand-700 dark:text-brand-400' 
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-50'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Audit Disclaimer */}
        <div className="p-3 bg-warning-50 dark:bg-warning-950/20 border border-warning-100 dark:border-warning-900/40 rounded-xl flex items-start gap-2.5">
          <AlertTriangle className="h-4 w-4 text-warning-600 dark:text-warning-500 mt-0.5 flex-shrink-0" />
          <p className="text-[10px] text-warning-700 dark:text-warning-400 leading-4 font-mono">
            <strong>CareOS Security Audit trail:</strong> Registering or modifying clinical patient data constitutes a HIPAA-relevant entry. This action will be securely cataloged in the local <strong>Audit Security Trails</strong> module matching active profile ID: <strong>{user?.fullName} ({user?.role})</strong>.
          </p>
        </div>

        {/* Buttons */}
        <div className="flex justify-end gap-3 pt-4 border-t border-slate-150 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 border border-slate-200/60 dark:border-slate-700/60 hover:bg-slate-50/50 dark:hover:bg-slate-800/50 rounded-lg text-slate-700 dark:text-slate-300 text-sm font-medium cursor-pointer transition-colors backdrop-blur-sm"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="premium-button btn-primary"
          >
            <Save className="h-4 w-4" />
            {editPatient ? 'Update Clinical Record' : 'Finalize Registration'}
          </button>
        </div>
      </form>
    </div>
  );
}
