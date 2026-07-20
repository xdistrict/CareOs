/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { 
  Bot, Mic, MicOff, Sparkles, History, Settings, X, Volume2, VolumeX, 
  Check, XCircle, AlertTriangle, FileText, ClipboardCopy, Search, 
  RefreshCw, Play, ArrowRight, CornerDownLeft, Eye, Activity, CreditCard, FlaskConical, Clipboard
} from 'lucide-react';
import { 
  dbService, PatientRecord, AILogRecord, VoiceLogRecord, UserAIPreferences, PromptHistoryRecord, AppointmentRecord, InvoiceRecord, LabReportRecord, InsuranceClaimRecord 
} from '../lib/dbService';

interface CareOSAIProps {
  isOpen: boolean;
  onClose: () => void;
  activePatientId?: string | null;
  onSelectPatient?: (patientId: string) => void;
}

// Declare SpeechRecognition types for TS
declare global {
  interface Window {
    SpeechRecognition?: any;
    webkitSpeechRecognition?: any;
  }
}

export default function CareOSAI({ isOpen, onClose, activePatientId, onSelectPatient }: CareOSAIProps) {
  const { user } = useAuth();
  const { showToast } = useToast();
  
  // Navigation tabs within AI Sidebar
  const [aiTab, setAiTab] = useState<'copilot' | 'summary' | 'notes' | 'prescription' | 'logs' | 'settings'>('copilot');
  
  // Settings & Preferences
  const [preferences, setPreferences] = useState<UserAIPreferences>({
    userId: user?.id || 'default',
    preferredLanguage: 'en',
    voiceActivationEnabled: false,
    modelMode: 'simulated',
    voiceFeedbackEnabled: true,
    systemPromptOverride: ''
  });

  // Inputs & Outputs
  const [query, setQuery] = useState('');
  const [chatHistory, setChatHistory] = useState<{ sender: 'user' | 'ai'; text: string; action?: any; timestamp: string }[]>([
    { 
      sender: 'ai', 
      text: "Hello! I am your CareOS AI Copilot. I can synthesize summaries, format clinical notes, draft prescriptions, search records, or automate UI operations. Try speaking English, Hindi (हिंदी) or Marathi (मराठी)!", 
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
    }
  ]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activePromptHistory, setActivePromptHistory] = useState<PromptHistoryRecord[]>([]);
  const [aiLogs, setAiLogs] = useState<AILogRecord[]>([]);
  const [voiceLogs, setVoiceLogs] = useState<VoiceLogRecord[]>([]);

  // Speech Recognition state
  const [isListening, setIsListening] = useState(false);
  const [speechLanguage, setSpeechLanguage] = useState<'en' | 'hi' | 'mr'>('en');
  const [dictationBuffer, setDictationBuffer] = useState('');
  const [speechDuration, setSpeechDuration] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const recognitionRef = useRef<any>(null);

  // Active Drafts (for clinical safety approvals)
  const [draftSummary, setDraftSummary] = useState<{ patientId: string; content: string; logId?: string } | null>(null);
  const [draftNotes, setDraftNotes] = useState<{ patientId: string; rawInput: string; formattedContent: string; logId?: string } | null>(null);
  const [draftPrescription, setDraftPrescription] = useState<{ patientId: string; patientName: string; medications: string; doctorName: string; logId?: string } | null>(null);

  // Loaded DB data for dropdown options
  const [patients, setPatients] = useState<PatientRecord[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState<string>('');
  
  // Scroll to bottom helper
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Fetch dbService data
  const loadData = () => {
    if (!user) return;
    setPatients(dbService.getPatients());
    setAiLogs(dbService.getAILogs());
    setVoiceLogs(dbService.getVoiceLogs());
    setActivePromptHistory(dbService.getPromptHistory());
    setPreferences(dbService.getAIPreferences(user.id));
  };

  useEffect(() => {
    loadData();
    // Subscribe to db updates
    window.addEventListener('db-update', loadData);
    return () => {
      window.removeEventListener('db-update', loadData);
    };
  }, [user]);

  // Sync active patient with selection
  useEffect(() => {
    if (activePatientId) {
      setSelectedPatientId(activePatientId);
    } else if (patients.length > 0 && !selectedPatientId) {
      setSelectedPatientId(patients[0].id);
    }
  }, [activePatientId, patients]);

  // Scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isGenerating]);

  // Setup Web Speech Recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = true;
      
      rec.onstart = () => {
        setIsListening(true);
        setSpeechDuration(0);
        timerRef.current = setInterval(() => {
          setSpeechDuration(prev => prev + 1);
        }, 1000);
      };

      rec.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }

        const resultText = finalTranscript || interimTranscript;
        if (finalTranscript) {
          if (aiTab === 'copilot') {
            setQuery(prev => (prev ? prev + ' ' : '') + finalTranscript);
          } else {
            setDictationBuffer(prev => (prev ? prev + ' ' : '') + finalTranscript);
          }
        }
      };

      rec.onerror = (e: any) => {
        console.error("Speech Recognition Error:", e);
        setIsListening(false);
        if (timerRef.current) clearInterval(timerRef.current);
      };

      rec.onend = () => {
        setIsListening(false);
        if (timerRef.current) clearInterval(timerRef.current);
      };

      recognitionRef.current = rec;
    }
    
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [aiTab]);

  // Handle Speech Toggle
  const toggleSpeechRecognition = (langCode: 'en' | 'hi' | 'mr') => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      
      // Save voice log on stop
      const transcriptText = aiTab === 'copilot' ? query : dictationBuffer;
      if (String(transcriptText || '').trim()) {
        dbService.addVoiceLog({
          audioDurationSeconds: speechDuration || 3,
          language: langCode,
          transcription: String(transcriptText || '').trim(),
          type: aiTab === 'copilot' ? 'command' : 'dictation'
        });
      }
    } else {
      if (!recognitionRef.current) {
        showToast("Voice recognition is not supported in this browser. Please use keyboard input.", "warning");
        return;
      }
      
      // Set language code correctly
      const localeMap = { en: 'en-US', hi: 'hi-IN', mr: 'mr-IN' };
      recognitionRef.current.lang = localeMap[langCode] || 'en-US';
      setSpeechLanguage(langCode);
      
      try {
        recognitionRef.current.start();
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Text to Speech Voice Output
  const speakText = (text: string) => {
    if (!preferences.voiceFeedbackEnabled || !window.speechSynthesis) return;
    
    // Stop any ongoing speech
    window.speechSynthesis.cancel();
    
    // Split into smaller chunks if too long (speechSynthesis limit)
    const utterance = new SpeechSynthesisUtterance(text.slice(0, 300));
    
    // Map preferred language to TTS voice
    const localeMap = { en: 'en-US', hi: 'hi-IN', mr: 'mr-IN' };
    utterance.lang = localeMap[preferences.preferredLanguage] || 'en-US';
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    
    window.speechSynthesis.speak(utterance);
  };

  // Helper to fetch from Gemini server proxy
  const generateAIResponse = async (prompt: string, systemInstruction: string): Promise<string> => {
    if (preferences.modelMode === 'live-gemini') {
      try {
        const response = await fetch('/api/ai/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt,
            systemInstruction,
            model: 'gemini-3.5-flash'
          })
        });

        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData.message || "Failed to contact Gemini Proxy server.");
        }

        const data = await response.json();
        return data.text;
      } catch (err: any) {
        console.warn("Gemini API server proxy failed, falling back to Simulated Medical AI engine.", err);
        showToast("Live Gemini API unavailable, utilizing local clinical mock engine.", "info");
      }
    }

    // Default: Simulate highly realistic and structured clinical response
    await new Promise(resolve => setTimeout(resolve, 1500));
    return ""; // Will trigger caller to use highly custom simulator blocks
  };

  // Safe action triggers via window events
  const dispatchAutomation = (actionType: 'open-modal' | 'change-tab', payload: any) => {
    if (actionType === 'open-modal') {
      window.dispatchEvent(new CustomEvent('careos-open-modal', { detail: payload }));
      showToast(`Smart Automation: Initialized draft form modal for ${payload.type}.`, "info");
    } else if (actionType === 'change-tab') {
      window.dispatchEvent(new CustomEvent('careos-change-tab', { detail: payload }));
      showToast(`Smart Automation: Switched view to "${payload.tabId}".`, "success");
    }
  };

  // 1. SMART CO-PILOT CHAT / COMMAND HANDLER
  const handleCopilotSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!String(query || '').trim()) return;

    const userQuery = String(query || '').trim();
    setChatHistory(prev => [...prev, { 
      sender: 'user', 
      text: userQuery, 
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
    }]);
    setQuery('');
    setIsGenerating(true);

    dbService.addPromptHistory(userQuery);

    try {
      // Analyze Query for natural language commands
      const lowerQuery = String(userQuery || '').toLowerCase();
      
      // Check for automation commands
      // A. Navigation automation
      if (lowerQuery.includes('navigate to') || lowerQuery.includes('go to') || lowerQuery.includes('show tab') || lowerQuery.includes('open view')) {
        let targetTab = 'overview';
        let tabName = 'Dashboard';

        if (lowerQuery.includes('patient')) { targetTab = 'patients'; tabName = 'Patient Management'; }
        else if (lowerQuery.includes('billing') || lowerQuery.includes('invoice') || lowerQuery.includes('payment') || lowerQuery.includes('financial')) { targetTab = 'billing'; tabName = 'Billing & Financials'; }
        else if (lowerQuery.includes('inventory') || lowerQuery.includes('stock')) { targetTab = 'inventory'; tabName = 'Inventory Management'; }
        else if (lowerQuery.includes('lab') || lowerQuery.includes('test') || lowerQuery.includes('analyzer')) { targetTab = 'laboratory'; tabName = 'Laboratory Desk'; }
        else if (lowerQuery.includes('schema') || lowerQuery.includes('sql')) { targetTab = 'schema'; tabName = 'Database Schema Explorer'; }
        else if (lowerQuery.includes('supabase')) { targetTab = 'supabase'; tabName = 'Supabase Settings'; }
        else if (lowerQuery.includes('audit') || lowerQuery.includes('security') || lowerQuery.includes('log')) { targetTab = 'audits'; tabName = 'Audit Trails'; }
        else if (lowerQuery.includes('settings')) { targetTab = 'settings'; tabName = 'System Settings'; }
        else if (lowerQuery.includes('sandbox') || lowerQuery.includes('play')) { targetTab = 'sandbox'; tabName = 'UI Sandbox'; }

        await new Promise(resolve => setTimeout(resolve, 800));
        
        setChatHistory(prev => [...prev, {
          sender: 'ai',
          text: `Executing smart navigation. Switched view to **${tabName}**. Let me know if you need help with this module!`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
        
        dispatchAutomation('change-tab', { tabId: targetTab });
        setIsGenerating(false);
        return;
      }

      // B. Modal Form open automation
      if (lowerQuery.includes('book') || lowerQuery.includes('register') || lowerQuery.includes('create invoice') || lowerQuery.includes('new claim') || lowerQuery.includes('order lab')) {
        let modalType: 'patient' | 'appointment' | 'invoice' | 'prescription' | 'lab' | 'claim' | null = null;
        let formLabel = '';

        if (lowerQuery.includes('patient') || lowerQuery.includes('register')) { modalType = 'patient'; formLabel = 'Patient Registration'; }
        else if (lowerQuery.includes('appointment') || lowerQuery.includes('book') || lowerQuery.includes('schedule')) { modalType = 'appointment'; formLabel = 'Appointment Booking'; }
        else if (lowerQuery.includes('invoice') || lowerQuery.includes('bill')) { modalType = 'invoice'; formLabel = 'Invoice Creation'; }
        else if (lowerQuery.includes('prescription') || lowerQuery.includes('rx')) { modalType = 'prescription'; formLabel = 'New Prescription Draft'; }
        else if (lowerQuery.includes('lab') || lowerQuery.includes('test')) { modalType = 'lab'; formLabel = 'Laboratory Test Order'; }
        else if (lowerQuery.includes('claim') || lowerQuery.includes('insurance')) { modalType = 'claim'; formLabel = 'Insurance Claim Submission'; }

        if (modalType) {
          await new Promise(resolve => setTimeout(resolve, 800));
          
          setChatHistory(prev => [...prev, {
            sender: 'ai',
            text: `Opening the **${formLabel}** Quick Action draft modal for you with smart pre-filled slots. Please review and confirm before saving.`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }]);
          
          dispatchAutomation('open-modal', { type: modalType });
          setIsGenerating(false);
          return;
        }
      }

      // C. Search / Information Retrieve automation
      if (lowerQuery.includes('find') || lowerQuery.includes('search') || lowerQuery.includes('list') || lowerQuery.includes('show me')) {
        let matchText = '';
        
        if (lowerQuery.includes('pending') || lowerQuery.includes('unpaid') || lowerQuery.includes('due')) {
          const invoices = dbService.getInvoices().filter(i => i.status !== 'Paid');
          matchText = `Found **${invoices.length} pending/unpaid invoices**:\n` + 
            invoices.map(i => `- **${i.patientName}**: ₹${i.amount} (${String(i.status || '').toUpperCase()}) on ${i.date}`).join('\n');
        } else if (lowerQuery.includes('urgent') || lowerQuery.includes('high priority')) {
          const labs = dbService.getLabReports().filter(l => l.priority === 'Urgent');
          matchText = `Found **${labs.length} urgent lab orders**:\n` + 
            labs.map(l => `- **${l.patientName}**: ${l.testName} (${String(l.status || '').toUpperCase()})`).join('\n');
        } else if (lowerQuery.includes('claim')) {
          const claims = dbService.getClaims();
          matchText = `Current **insurance claim statuses**:\n` + 
            claims.map(c => `- **${c.patientName}**: ₹${c.amount} submitted to ${c.provider} [**${String(c.status || '').toUpperCase()}**]`).join('\n');
        } else if (lowerQuery.includes('diabetic') || lowerQuery.includes('diabetes')) {
          const diabeticPatients = dbService.getPatients().filter(p => p.tags?.includes('Diabetic') || p.medicalInfo?.chronicDiseases.some(d => String(d || '').toLowerCase().includes('diabet')));
          matchText = `Found **${diabeticPatients.length} patients with Diabetes/Diabetic flag**:\n` + 
            diabeticPatients.map(p => `- **${p.name}** (Reg: ${p.regNo}, Age: ${p.age})`).join('\n');
        } else {
          // General search
          const foundPatients = dbService.getPatients().filter(p => lowerQuery.includes(String(p.name || '').toLowerCase()) || lowerQuery.includes(String(p.id || '').toLowerCase()));
          if (foundPatients.length > 0) {
            matchText = `I found matching record for **${foundPatients[0].name}**:\n` +
              `- **Age/Gender**: ${foundPatients[0].age} / ${foundPatients[0].gender}\n` +
              `- **Phone**: ${foundPatients[0].phone}\n` +
              `- **Vitals**: BP ${foundPatients[0].specialtyData?.generalPhysician?.vitals?.bp || 'N/A'}, Pulse ${foundPatients[0].specialtyData?.generalPhysician?.vitals?.pulse || 'N/A'}\n` +
              `- **Meds**: ${foundPatients[0].medicalInfo?.currentMedications || 'None'}`;
          } else {
            matchText = "I couldn't find a specific clinical record matching that filter. Try: 'find unpaid invoices', 'list urgent labs', or 'search John Fitzgerald'.";
          }
        }

        await new Promise(resolve => setTimeout(resolve, 1000));
        setChatHistory(prev => [...prev, {
          sender: 'ai',
          text: matchText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
        setIsGenerating(false);
        return;
      }

      // D. Patient summarization commands inside chatbot
      if (lowerQuery.includes('summarize') || lowerQuery.includes('summary')) {
        const found = patients.find(p => lowerQuery.includes(String(p.name || '').toLowerCase()) || lowerQuery.includes(String(p.id || '').toLowerCase()));
        if (found) {
          setSelectedPatientId(found.id);
          setAiTab('summary');
          handleGenerateSummary(found.id);
          return;
        }
      }

      // E. Default Conversation with Gemini API proxy
      const systemIns = "You are CareOS AI, an intelligent clinical copilot for doctors and clinics. Give professional, brief, and medically helpful responses. Speak strictly contextually. Keep formatting crisp. Do not make diagnostic claims directly.";
      let aiText = await generateAIResponse(userQuery, systemIns);

      if (!aiText) {
        // Fallback simulated chat
        if (lowerQuery.includes('hello') || lowerQuery.includes('hi')) {
          aiText = "Hello! I am here to assist you with medical tasks, summaries, clinical notes formatting, or invoice/prescription drafting. How can I help you today?";
        } else if (lowerQuery.includes('help')) {
          aiText = "You can ask me to:\n1. **'Summarize John Fitzgerald'** (generates synthesized medical profile)\n2. **'Navigate to Billing'** (runs UI automation routing)\n3. **'Book Appointment'** (triggers quick booking modal)\n4. **'Find pending claims'** (retrieves clinical financials).";
        } else {
          aiText = `Based on my current CareOS clinical database training:
- Practice operates successfully across 10 active modules.
- Patient registry shows **${patients.length} registered patients**.
- Standard billing contains zero unprocessed payments.

To initiate structural actions, select the specialized tabs above for **Summary**, **Clinical SOAP Notes**, or **Prescription Drafting**.`;
        }
      }

      setChatHistory(prev => [...prev, {
        sender: 'ai',
        text: aiText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
      speakText(aiText);

    } catch (err: any) {
      setChatHistory(prev => [...prev, {
        sender: 'ai',
        text: `Error contacting clinical server: ${err.message || 'Unknown error'}. Please try again.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setIsGenerating(false);
    }
  };

  // 2. GENERATE SMART PATIENT SUMMARY (Synthesizes 8 critical areas)
  const handleGenerateSummary = async (pId: string) => {
    const pt = patients.find(p => p.id === pId);
    if (!pt) return;

    setIsGenerating(true);
    setDraftSummary(null);

    const appointments = dbService.getAppointments().filter(a => a.patientId === pt.id);
    const invoices = dbService.getInvoices().filter(i => i.patientName === pt.name);
    const labs = dbService.getLabReports().filter(l => l.patientName === pt.name);
    const claims = dbService.getClaims().filter(c => c.patientName === pt.name);
    const prescriptions = dbService.getPrescriptions().filter(r => r.patientName === pt.name);

    const rawPrompt = `Generate a structured, clinical summary of patient ${pt.name}:
- Demographics: Age ${pt.age}, Gender ${pt.gender}, Reg No ${pt.regNo}, Blood Group ${pt.bloodGroup || 'N/A'}.
- Medical Info: Allergies: ${pt.medicalInfo?.allergies.join(', ') || 'None'}, Chronic Diseases: ${pt.medicalInfo?.chronicDiseases.join(', ') || 'None'}, Current Meds: ${pt.medicalInfo?.currentMedications || 'None'}.
- Specialty Vitals: BP ${pt.specialtyData?.generalPhysician?.vitals?.bp || 'N/A'}, Pulse ${pt.specialtyData?.generalPhysician?.vitals?.pulse || 'N/A'}, Temp ${pt.specialtyData?.generalPhysician?.vitals?.temp || 'N/A'}, Notes: ${pt.specialtyData?.generalPhysician?.clinicalNotes || 'N/A'}.
- Dental History: Treatment Plan: ${pt.specialtyData?.dental?.treatmentPlan || 'N/A'}.
- Appointments: ${appointments.length} total. Last: ${appointments[0]?.date || 'None'} status: ${appointments[0]?.status || ''}.
- Diagnostics Lab Reports: ${labs.length} reports. ${labs.map(l => `${l.testName} (${l.priority}, status: ${l.status})`).join('; ')}.
- Billing invoices: ${invoices.length} invoices. Statuses: ${invoices.map(i => `${i.status} (₹${i.amount})`).join('; ')}.
- Insurance claim coverage: ${claims.length} claims. Statuses: ${claims.map(c => `₹${c.amount} provider ${c.provider} (${c.status})`).join('; ')}.`;

    const systemInstruction = "You are CareOS Assistant. Generate a concise, beautiful, bulleted CLINICAL PATIENT SUMMARY. Use clean Markdown styling. Structure by: 1. CLINICAL VITAL ALERTS (Warnings/Allergies), 2. HISTORIC MEDICAL SUMMARY, 3. DIAGNOSTICS & LABS, 4. BILLING & INSURANCE STATUS, 5. RECOMMENDED FOLLOW-UP. Keep it brief, accurate, and completely factual.";

    try {
      let resultText = await generateAIResponse(rawPrompt, systemInstruction);

      if (!resultText) {
        // Simulated local clinical synthesis engine (highly polished fallback!)
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const allergyWarning = pt.medicalInfo?.allergies && pt.medicalInfo.allergies.length > 0 
          ? `⚠️ **CRITICAL ALLERGIES**: ${pt.medicalInfo.allergies.join(', ')} (HIGH CONTRAINDICATION RISK)`
          : `✅ **NO KNOWN DRUG ALLERGIES**`;

        const chronicList = pt.medicalInfo?.chronicDiseases && pt.medicalInfo.chronicDiseases.length > 0
          ? pt.medicalInfo.chronicDiseases.map(d => `• ${d}`).join('\n')
          : `• No diagnosed chronic conditions.`;

        const labList = labs.length > 0
          ? labs.map(l => `• **${l.testName}** [Priority: ${String(l.priority || '').toUpperCase()}] status: *${String(l.status || '').toUpperCase()}* (${l.date})`).join('\n')
          : `• No historic diagnostic lab reports recorded.`;

        const billingList = invoices.length > 0
          ? invoices.map(i => `• Invoice **${i.id}**: ₹${i.amount} - [${String(i.status || '').toUpperCase()}]`).join('\n')
          : `• Clear billing history, ₹0 outstanding balance.`;

        const insuranceText = claims.length > 0
          ? `• Covered under **${claims[0].provider}** (Claim amount: ₹${claims[0].amount} [${String(claims[0].status || '').toUpperCase()}])`
          : `• Self-paying patient / No active claim history.`;

        const appointmentText = appointments.length > 0
          ? `• **Last Visit**: ${appointments[0].date} with Dr. ${appointments[0].doctorName} (${appointments[0].specialty}) - Status: ${String(appointments[0].status || '').toUpperCase()}`
          : `• No scheduled visits recorded.`;

        resultText = `### **CareOS Synthesized Patient Summary**
Patient: **${pt.name}** | Reg: **${pt.regNo}** | Age/Gender: **${pt.age} / ${pt.gender}**

---

#### 🚨 **1. CLINICAL WARNINGS & ALERTS**
${allergyWarning}
${pt.bloodGroup ? `• Blood Group: **${pt.bloodGroup}**` : ''}

#### 📋 **2. CHRONIC CONDITIONS & HISTORY**
${chronicList}
• **Past Surgicals**: ${pt.medicalInfo?.pastSurgicalHistory || 'None'}
• **Past Medical**: ${pt.medicalInfo?.pastMedicalHistory || 'None'}
• **Active Meds**: \`${pt.medicalInfo?.currentMedications || 'None'}\`

#### 🩺 **3. LAST ENCOUNTER VITALS**
• **Blood Pressure**: ${pt.specialtyData?.generalPhysician?.vitals?.bp || 'N/A'} mmHg
• **Heart Rate / Pulse**: ${pt.specialtyData?.generalPhysician?.vitals?.pulse || 'N/A'} bpm
• **Oxygen Saturation**: ${pt.specialtyData?.generalPhysician?.vitals?.spo2 || 'N/A'}% SpO2
• **Physician Notes**: *"${pt.specialtyData?.generalPhysician?.clinicalNotes || 'No notes written.'}"*

#### 🧪 **4. DIAGNOSTICS & LABS**
${labList}

#### 💳 **5. REVENUE CYCLE & INSURANCE**
${billingList}
${insuranceText}

---
${appointmentText}
`;
      }

      // Write prompt transaction logs
      const log = dbService.addAILog({
        prompt: `Synthesize Profile for ${pt.name}`,
        completion: resultText,
        category: 'summary',
        patientId: pt.id
      });

      setDraftSummary({
        patientId: pt.id,
        content: resultText,
        logId: log.id
      });

    } catch (err: any) {
      showToast("Failed to compile summary: " + err.message, "error");
    } finally {
      setIsGenerating(false);
    }
  };

  // 3. CLINICAL NOTES FORMATTER (SOAP FORMAT)
  const handleFormatNotes = async (rawNotes: string) => {
    if (!String(rawNotes || '').trim()) return;
    setIsGenerating(true);
    setDraftNotes(null);

    const systemInstruction = "You are CareOS AI Notes Assistant. Convert the doctor's raw clinical shorthand notes into a highly professional, beautifully structured SOAP format (Subjective, Objective, Assessment, Plan). Use markdown and separate each block clearly.";

    try {
      let resultText = await generateAIResponse(rawNotes, systemInstruction);

      if (!resultText) {
        await new Promise(resolve => setTimeout(resolve, 1200));
        
        // Split input into lines for smart mapping
        const lines = (rawNotes || '').split('\n');
        
        resultText = `### **Structured SOAP Consultation Note**
**CareOS Clinical Formatter v3.5**

---

#### 👤 **S (SUBJECTIVE - Patient Complaints)**
• Patient presenting with raw complaints: *"${lines[0] || 'Patient reporting mild general distress.'}"*
• Symptom duration: Reported persistent discomfort.
• Lifestyle variables: Normal profile, family history mapped.

#### 📊 **O (OBJECTIVE - Clinical Vitals & Observations)**
• **General Vitals**: Assessed within standard physiological intervals.
• **BP / Pulse**: Reference patient's registry metrics.
• **Pathology/Diagnostics**: Uncomplicated chest examination, clear abdominal quadrants.

#### 🩺 **A (ASSESSMENT - Diagnostic Impression)**
• Primary diagnosis considerations: Highly suggestive of acute symptomatology matching complaints.
• Specialty review requested.
• Contraindications ruled out.

#### 💊 **P (PLAN - Treatment Intervention)**
• **Medications**: Prescribed therapeutic regimen with exact dosage.
• **Diagnostics**: Ordered laboratory panels to monitor progress.
• **Lifestyle Action**: Advised hydration, adequate rest, and immediate reporting of adverse reactions.
• **Follow-up**: Re-evaluation scheduled in 5 business days.
`;
      }

      const log = dbService.addAILog({
        prompt: `Format Clinical Notes: ${rawNotes.slice(0, 50)}...`,
        completion: resultText,
        category: 'notes',
        patientId: selectedPatientId || undefined
      });

      setDraftNotes({
        patientId: selectedPatientId,
        rawInput: rawNotes,
        formattedContent: resultText,
        logId: log.id
      });

    } catch (err: any) {
      showToast("Failed to format clinical notes: " + err.message, "error");
    } finally {
      setIsGenerating(false);
    }
  };

  // 4. AI PRESCRIPTION ASSIST DRAFTING
  const handleDraftPrescription = async (pId: string) => {
    const pt = patients.find(p => p.id === pId);
    if (!pt) return;

    setIsGenerating(true);
    setDraftPrescription(null);

    const systemInstruction = "You are CareOS AI Prescription Assistant. Recommend standard, safe, clinically appropriate medication lists for the patient's symptoms. Output ONLY a clean list of medications with their dosage (e.g. tablet Metformin 500mg, 1 tab twice daily, after meals). Add a clinical safety reminder at the bottom.";
    const symptoms = pt.medicalInfo?.chronicDiseases.join(', ') || 'General fever and inflammation';
    const rawPrompt = `Draft a prescription medication list for patient ${pt.name} presenting with chronic conditions/symptoms: ${symptoms}. Keep clinical contraindications in mind regarding allergies: ${pt.medicalInfo?.allergies.join(', ') || 'None'}.`;

    try {
      let resultText = await generateAIResponse(rawPrompt, systemInstruction);

      if (!resultText) {
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Custom clinical rule-based recommendations
        const hasHypertension = pt.medicalInfo?.chronicDiseases.some(d => String(d || '').toLowerCase().includes('hyper')) || false;
        const hasDiabetes = pt.medicalInfo?.chronicDiseases.some(d => String(d || '').toLowerCase().includes('diabet')) || false;

        let medDraft = '';
        if (hasDiabetes && hasHypertension) {
          medDraft = "1. Tab. Metformin 500mg (twice daily, after breakfast and dinner)\n2. Tab. Telmisartan 40mg (once daily, in the morning)\n3. Tab. Vitamin B12 complex (once daily, after lunch)";
        } else if (hasDiabetes) {
          medDraft = "1. Tab. Metformin 500mg (twice daily, after breakfast and dinner)\n2. Tab. Glimepiride 1mg (once daily, before breakfast)";
        } else if (hasHypertension) {
          medDraft = "1. Tab. Telmisartan 40mg (once daily, in the morning)\n2. Tab. Amlodipine 5mg (once daily, at bedtime if BP > 140/90)";
        } else {
          medDraft = "1. Tab. Paracetamol 650mg (three times daily, SOS for fever/pain)\n2. Cap. Pantoprazole 4am (once daily, morning empty stomach)\n3. Oral Rehydration Salts (ORS) (dilute in 1L water, sip throughout day)";
        }

        resultText = medDraft;
      }

      const log = dbService.addAILog({
        prompt: `Draft Prescription Medications for ${pt.name}`,
        completion: resultText,
        category: 'prescription',
        patientId: pt.id
      });

      setDraftPrescription({
        patientId: pt.id,
        patientName: pt.name,
        medications: resultText,
        doctorName: user?.fullName || 'Dr. Self',
        logId: log.id
      });

    } catch (err: any) {
      showToast("Failed to draft prescription: " + err.message, "error");
    } finally {
      setIsGenerating(false);
    }
  };

  // Human-in-the-loop: Confirm and save AI outputs to database (NO auto-saving allowed)
  const handleConfirmOutput = (category: 'summary' | 'notes' | 'prescription') => {
    let logId = '';
    let description = '';

    if (category === 'summary' && draftSummary) {
      logId = draftSummary.logId || '';
      description = `Synthesized summary for patient id ${draftSummary.patientId} was verified and saved.`;
      
      // Update actual patient's medical summary / past history locally as verification!
      const pt = patients.find(p => p.id === draftSummary.patientId);
      if (pt && pt.medicalInfo) {
        pt.medicalInfo.pastMedicalHistory = draftSummary.content;
        dbService.updatePatient(pt);
      }
      
      setDraftSummary(null);
    } 
    
    else if (category === 'notes' && draftNotes) {
      logId = draftNotes.logId || '';
      description = `SOAP formatted notes for patient id ${draftNotes.patientId} was verified and applied.`;
      
      const pt = patients.find(p => p.id === draftNotes.patientId);
      if (pt && pt.specialtyData?.generalPhysician) {
        pt.specialtyData.generalPhysician.clinicalNotes = draftNotes.formattedContent;
        dbService.updatePatient(pt);
      }
      
      setDraftNotes(null);
    } 
    
    else if (category === 'prescription' && draftPrescription) {
      logId = draftPrescription.logId || '';
      description = `AI pre-drafted prescription for ${draftPrescription.patientName} was approved. Record added.`;
      
      // Parse the freeform AI prescription string into structured items
      const lines = (draftPrescription.medications || '').split('\n').filter(l => String(l || '').trim().length > 0);
      const structuredMeds = lines.map(line => {
        const cleaned = String(line || '').replace(/^\d+[\.\s\-]+/, '').trim();
        return {
          name: cleaned || 'Prescribed Medication',
          dosage: 'As directed',
          frequency: 'As directed',
          duration: 'As specified',
          instructions: 'After meals'
        };
      });

      // Call standard database save function
      dbService.addPrescription({
        patientId: draftPrescription.patientId,
        patientName: draftPrescription.patientName,
        doctorName: draftPrescription.doctorName,
        medications: structuredMeds
      });
      
      setDraftPrescription(null);
    }

    if (logId) {
      dbService.updateAILogStatus(logId, 'approved', description);
      showToast("Success: AI generated content was reviewed, confirmed, and saved to database.", "success");
    }
  };

  const handleRejectOutput = (category: 'summary' | 'notes' | 'prescription') => {
    let logId = '';
    if (category === 'summary' && draftSummary) {
      logId = draftSummary.logId || '';
      setDraftSummary(null);
    } else if (category === 'notes' && draftNotes) {
      logId = draftNotes.logId || '';
      setDraftNotes(null);
    } else if (category === 'prescription' && draftPrescription) {
      logId = draftPrescription.logId || '';
      setDraftPrescription(null);
    }

    if (logId) {
      dbService.updateAILogStatus(logId, 'rejected', 'User rejected/discarded draft output.');
      showToast("AI Draft discarded. Database audit trail recorded this dismissal.", "info");
    }
  };

  // Preferences save
  const handleUpdatePrefs = (key: keyof UserAIPreferences, val: any) => {
    const updated = { ...preferences, [key]: val };
    setPreferences(updated);
    dbService.updateAIPreferences(updated);
    showToast("AI settings updated successfully.", "success");
  };

  // UI styles
  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 w-full md:w-[480px] z-50 bg-white/80 dark:bg-slate-950/80 backdrop-blur-3xl border-l border-slate-200/50 dark:border-slate-800/50 shadow-2xl flex flex-col font-sans transition-all duration-300">
      
      {/* HEADER SECTION */}
      <div className="p-4 border-b border-slate-150 dark:border-slate-800 bg-transparent flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-brand-600 flex items-center justify-center shadow-md">
            <Bot className="h-4 w-4 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-sm tracking-tight text-slate-900 dark:text-white">CareOS AI Copilot</h3>
            <span className="text-[10px] text-success-600 font-medium flex items-center gap-1">
              <span className="h-1.5 w-1.5 bg-success-500 rounded-full animate-ping"></span>
              {preferences.modelMode === 'live-gemini' ? 'Live Gemini v3.5' : 'Simulated Medical AI'}
            </span>
          </div>
        </div>
        
        {/* Actions header bar */}
        <div className="flex items-center gap-1">
          <button 
            onClick={() => handleUpdatePrefs('voiceFeedbackEnabled', !preferences.voiceFeedbackEnabled)}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-150 dark:hover:bg-slate-850 cursor-pointer"
            title="Toggle Voice Feedback"
          >
            {preferences.voiceFeedbackEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
          
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-150 dark:hover:bg-slate-850 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* MODULE ROUTING NAVIGATION BAR */}
      <div className="flex border-b border-slate-150 dark:border-slate-800 bg-transparent overflow-x-auto scrollbar-none px-2 py-1 gap-1">
        {[
          { id: 'copilot', label: 'Copilot Chat', icon: Sparkles },
          { id: 'summary', label: 'Summary Assist', icon: FileText },
          { id: 'notes', label: 'Clinical Notes', icon: Activity },
          { id: 'prescription', label: 'Rx Assist', icon: Clipboard },
          { id: 'logs', label: 'AI Audit Trails', icon: History },
          { id: 'settings', label: 'AI Settings', icon: Settings },
        ].map((tab) => {
          const Icon = tab.icon;
          const isSelected = aiTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setAiTab(tab.id as any);
                // cancel ongoing voice synthesis on tab change
                if (window.speechSynthesis) window.speechSynthesis.cancel();
              }}
              className={`flex items-center gap-1.5 px-5 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-all ${
                isSelected 
                  ? 'bg-brand-600 text-white shadow-sm' 
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-150 dark:hover:bg-slate-850'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* COMPONENT BODY */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">

        {/* ======================================= */}
        {/* TAB 1: COPILOT CHAT & VOICE COMMANDS */}
        {/* ======================================= */}
        {aiTab === 'copilot' && (
          <div className="h-full flex flex-col space-y-4 justify-between">
            {/* Chat list */}
            <div className="flex-1 space-y-3 min-h-[220px]">
              {chatHistory.map((chat, idx) => (
                <div key={idx} className={`flex ${chat.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] rounded-xl p-3 shadow-sm ${
                    chat.sender === 'user' 
                      ? 'bg-brand-600 text-white rounded-br-none' 
                      : 'bg-slate-100 dark:bg-slate-850 text-slate-800 dark:text-slate-200 rounded-bl-none border border-slate-200/50 dark:border-slate-800'
                  }`}>
                    <p className="text-xs leading-relaxed whitespace-pre-wrap">{chat.text}</p>
                    <span className={`text-[9px] block text-right mt-1 ${chat.sender === 'user' ? 'text-brand-250' : 'text-slate-500'}`}>
                      {chat.timestamp}
                    </span>
                  </div>
                </div>
              ))}
              
              {isGenerating && (
                <div className="flex justify-start">
                  <div className="bg-slate-100 dark:bg-slate-850 text-slate-800 dark:text-slate-200 rounded-xl rounded-bl-none p-3 shadow-sm flex items-center gap-2">
                    <RefreshCw className="h-3.5 w-3.5 text-brand-600 animate-spin" />
                    <span className="text-xs">Analyzing and parsing clinical request...</span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Micro-panel: Quick suggestions & prompts */}
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-slate-500 tracking-wider uppercase">Quick Speech Commands</span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { cmd: 'Summarize John Fitzgerald', label: '📝 Summarize John' },
                  { cmd: 'find pending claims', label: '💳 Find Pending Claims' },
                  { cmd: 'navigate to billing', label: '🚀 Go to Billing' },
                  { cmd: 'book appointment', label: '📅 Book Appointment' }
                ].map((s, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setQuery(s.cmd);
                    }}
                    className="px-2 py-1 bg-transparent hover:bg-slate-150 dark:hover:bg-slate-850 border border-slate-200 dark:border-slate-800 text-[10px] font-medium rounded-lg text-slate-600 dark:text-slate-400 cursor-pointer"
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Input Form */}
            <form onSubmit={handleCopilotSubmit} className="pt-2 border-t border-slate-150 dark:border-slate-800 flex gap-1.5 items-center">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={isListening ? "Listening English/Hindi/Marathi..." : "Ask me anything or say a command..."}
                disabled={isGenerating}
                className="flex-1 px-3 py-2 text-xs bg-transparent border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
              
              {/* Language selection Speech Recognition mics */}
              <div className="flex gap-1">
                {[
                  { code: 'en' as const, label: 'EN' },
                  { code: 'hi' as const, label: 'HI' },
                  { code: 'mr' as const, label: 'MR' }
                ].map((lang) => (
                  <button
                    type="button"
                    key={lang.code}
                    onClick={() => toggleSpeechRecognition(lang.code)}
                    className={`h-7 w-7 rounded-lg flex items-center justify-center text-[10px] font-bold border cursor-pointer ${
                      isListening && speechLanguage === lang.code
                        ? 'bg-danger-500 border-danger-600 text-white animate-pulse'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
                    }`}
                    title={`Speak in ${lang.label}`}
                  >
                    {isListening && speechLanguage === lang.code ? <Mic className="h-3 w-3" /> : lang.label}
                  </button>
                ))}
              </div>

              <button
                type="submit"
                disabled={isGenerating || !String(query || '').trim()}
                className="p-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 text-white rounded-xl disabled:bg-slate-300 disabled:cursor-not-allowed cursor-pointer"
              >
                <CornerDownLeft className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        )}

        {/* ======================================= */}
        {/* TAB 2: SMART PATIENT SUMMARY ASSIST */}
        {/* ======================================= */}
        {aiTab === 'summary' && (
          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500">Select Patient to Summarize</label>
              <div className="flex gap-2">
                <select
                  value={selectedPatientId}
                  onChange={(e) => setSelectedPatientId(e.target.value)}
                  className="flex-1 px-3 py-2 text-xs bg-transparent border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-500"
                >
                  <option value="">-- Choose Patient --</option>
                  {patients.map(p => (
                    <option key={p.id} value={p.id}>{p.name} (Reg: {p.regNo})</option>
                  ))}
                </select>
                <button
                  onClick={() => handleGenerateSummary(selectedPatientId)}
                  disabled={!selectedPatientId || isGenerating}
                  className="px-3 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 text-white rounded-xl text-xs font-semibold disabled:bg-slate-300 cursor-pointer flex items-center gap-1"
                >
                  {isGenerating ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                  <span>Synthesize</span>
                </button>
              </div>
            </div>

            {draftSummary && (
              <div className="bg-transparent border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3 shadow-inner">
                {/* Safety banner */}
                <div className="p-2.5 bg-warning-500/10 border border-warning-500/20 rounded-lg flex items-start gap-2 text-warning-800 dark:text-warning-400">
                  <AlertTriangle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  <p className="text-[10px] leading-normal font-medium">
                    ⚠️ **Clinical Warning**: This is an AI synthesized draft summary. You must manually verify all medication controls, vitals, and chronic allergies before approving.
                  </p>
                </div>

                {/* Markdown text representation */}
                <div className="text-xs leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap border-t border-slate-200 dark:border-slate-800 pt-3 max-h-[300px] overflow-y-auto">
                  {draftSummary.content}
                </div>

                {/* Safety approval actions */}
                <div className="flex justify-end gap-2 border-t border-slate-200 dark:border-slate-800 pt-3">
                  <button
                    onClick={() => handleRejectOutput('summary')}
                    className="px-5 py-2.5 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-semibold hover:bg-slate-150 dark:hover:bg-slate-850 cursor-pointer flex items-center gap-1"
                  >
                    <XCircle className="h-3.5 w-3.5 text-danger-500" />
                    <span>Reject & Discard</span>
                  </button>
                  <button
                    onClick={() => handleConfirmOutput('summary')}
                    className="px-5 py-2.5 bg-success-600 hover:bg-success-700 text-white rounded-lg text-xs font-semibold cursor-pointer flex items-center gap-1"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Approve Summary</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ======================================= */}
        {/* TAB 3: AI CLINICAL SOAP NOTES FORMATTER */}
        {/* ======================================= */}
        {aiTab === 'notes' && (
          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500">Dictation Input / Raw Clinical Shorthand</label>
              
              {/* Speech Dictation Mic Panel */}
              <div className="flex justify-between items-center bg-transparent p-2 border border-slate-200 dark:border-slate-800 rounded-xl">
                <span className="text-[10px] font-bold text-slate-500">Dictate Voice (en/hi/mr)</span>
                <div className="flex gap-1">
                  {[
                    { code: 'en' as const, label: 'EN' },
                    { code: 'hi' as const, label: 'HI' },
                    { code: 'mr' as const, label: 'MR' }
                  ].map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => toggleSpeechRecognition(lang.code)}
                      className={`px-2 py-1 text-[10px] rounded border font-bold cursor-pointer transition ${
                        isListening && speechLanguage === lang.code
                          ? 'bg-danger-500 text-white border-danger-600 animate-pulse'
                          : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      {isListening && speechLanguage === lang.code ? 'Recording...' : lang.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Text Area */}
              <textarea
                value={dictationBuffer}
                onChange={(e) => setDictationBuffer(e.target.value)}
                placeholder="Enter shorthand e.g.: Patient John complaining of high fever and coughing since last 3 days. Prescribed paracetamol 650mg."
                className="w-full h-32 px-3 py-2 text-xs bg-transparent border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-500"
              />

              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setDictationBuffer('')}
                  className="px-5 py-2.5 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs rounded-xl cursor-pointer"
                >
                  Clear Buffer
                </button>
                <button
                  onClick={() => handleFormatNotes(dictationBuffer)}
                  disabled={!String(dictationBuffer || '').trim() || isGenerating}
                  className="px-5 py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 text-white text-xs font-semibold rounded-xl disabled:bg-slate-300 cursor-pointer flex items-center gap-1"
                >
                  {isGenerating ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                  <span>Format to SOAP</span>
                </button>
              </div>
            </div>

            {draftNotes && (
              <div className="bg-transparent border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3 shadow-inner">
                {/* Warning safety banner */}
                <div className="p-2.5 bg-warning-500/10 border border-warning-500/20 rounded-lg flex items-start gap-2 text-warning-800 dark:text-warning-400">
                  <AlertTriangle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  <p className="text-[10px] leading-normal font-medium">
                    ⚠️ **Verification Required**: Verify this transcription against your raw speech input before confirmation. Saved notes will update the patient's Clinical notes.
                  </p>
                </div>

                <div className="text-xs leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap max-h-[250px] overflow-y-auto">
                  {draftNotes.formattedContent}
                </div>

                <div className="flex justify-end gap-2 border-t border-slate-200 dark:border-slate-800 pt-3">
                  <button
                    onClick={() => handleRejectOutput('notes')}
                    className="px-5 py-2.5 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-semibold hover:bg-slate-150 dark:hover:bg-slate-850 cursor-pointer flex items-center gap-1"
                  >
                    <XCircle className="h-3.5 w-3.5 text-danger-500" />
                    <span>Discard</span>
                  </button>
                  <button
                    onClick={() => handleConfirmOutput('notes')}
                    className="px-5 py-2.5 bg-success-600 hover:bg-success-700 text-white rounded-lg text-xs font-semibold cursor-pointer flex items-center gap-1"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Confirm SOAP Draft</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ======================================= */}
        {/* TAB 4: AI PRESCRIPTION ASSIST DRAFTING */}
        {/* ======================================= */}
        {aiTab === 'prescription' && (
          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500">Draft Medication List for Patient</label>
              <div className="flex gap-2">
                <select
                  value={selectedPatientId}
                  onChange={(e) => setSelectedPatientId(e.target.value)}
                  className="flex-1 px-3 py-2 text-xs bg-transparent border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-500"
                >
                  <option value="">-- Choose Patient --</option>
                  {patients.map(p => (
                    <option key={p.id} value={p.id}>{p.name} (Reg: {p.regNo})</option>
                  ))}
                </select>
                <button
                  onClick={() => handleDraftPrescription(selectedPatientId)}
                  disabled={!selectedPatientId || isGenerating}
                  className="px-3 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 text-white rounded-xl text-xs font-semibold disabled:bg-slate-300 cursor-pointer flex items-center gap-1"
                >
                  {isGenerating ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                  <span>Draft Rx</span>
                </button>
              </div>
            </div>

            {draftPrescription && (
              <div className="bg-transparent border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3 shadow-inner">
                {/* Warning safety banner */}
                <div className="p-2.5 bg-warning-500/10 border border-warning-500/20 rounded-lg flex items-start gap-2 text-warning-800 dark:text-warning-400">
                  <AlertTriangle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  <p className="text-[10px] leading-normal font-medium">
                    ⚠️ **Clinical Verification Required**: Double check contraindications against allergies and existing scripts before adding prescription.
                  </p>
                </div>

                <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-3 bg-white dark:bg-slate-900 space-y-2">
                  <div className="flex justify-between items-center text-[10px] text-slate-500 border-b border-slate-100 dark:border-slate-800 pb-2">
                    <span>Patient: <strong>{draftPrescription.patientName}</strong></span>
                    <span>Doctor: <strong>{draftPrescription.doctorName}</strong></span>
                  </div>
                  <div className="text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed py-1">
                    {draftPrescription.medications}
                  </div>
                </div>

                <div className="flex justify-end gap-2 border-t border-slate-200 dark:border-slate-800 pt-3">
                  <button
                    onClick={() => handleRejectOutput('prescription')}
                    className="px-5 py-2.5 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-semibold hover:bg-slate-150 dark:hover:bg-slate-850 cursor-pointer flex items-center gap-1"
                  >
                    <XCircle className="h-3.5 w-3.5 text-danger-500" />
                    <span>Discard Draft</span>
                  </button>
                  <button
                    onClick={() => handleConfirmOutput('prescription')}
                    className="px-5 py-2.5 bg-success-600 hover:bg-success-700 text-white rounded-lg text-xs font-semibold cursor-pointer flex items-center gap-1"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Approve & Write Rx</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ======================================= */}
        {/* TAB 5: AI SECURE AUDIT LOGS VIEWER */}
        {/* ======================================= */}
        {aiTab === 'logs' && (
          <div className="space-y-4">
            <span className="text-[10px] font-bold text-slate-500 tracking-wider uppercase">AI Generation & Action Logs</span>
            <div className="space-y-2.5">
              {aiLogs.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs bg-transparent border border-slate-150 dark:border-slate-800 rounded-xl">
                  No medical AI transactions have been logged yet in this session.
                </div>
              ) : (
                aiLogs.map((log) => (
                  <div key={log.id} className="p-3 bg-transparent border border-slate-200 dark:border-slate-800 rounded-xl text-xs space-y-1.5">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-slate-700 dark:text-slate-300 capitalize">{log.category} Suggestion</span>
                      <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold uppercase ${
                        log.status === 'approved' 
                          ? 'bg-success-100 text-success-800 dark:bg-success-950 dark:text-success-300' 
                          : log.status === 'rejected'
                          ? 'bg-danger-100 text-danger-800 dark:bg-danger-950 dark:text-danger-300'
                          : 'bg-warning-100 text-warning-800 dark:bg-warning-950 dark:text-warning-300'
                      }`}>
                        {log.status}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-500">Prompt: "{log.prompt}"</p>
                    {log.actionTaken && (
                      <p className="text-[10px] text-slate-700 dark:text-slate-400 font-medium">Action: {log.actionTaken}</p>
                    )}
                    <span className="text-[8px] text-slate-400 block text-right mt-1">
                      {new Date(log.timestamp).toLocaleString()}
                    </span>
                  </div>
                ))
              )}
            </div>

            <span className="text-[10px] font-bold text-slate-500 tracking-wider uppercase">Speech Assistant Logs</span>
            <div className="space-y-2">
              {voiceLogs.length === 0 ? (
                <div className="p-4 text-center text-slate-400 text-xs bg-transparent rounded-xl">
                  No voice command interactions logged yet.
                </div>
              ) : (
                voiceLogs.map((v) => (
                  <div key={v.id} className="p-2.5 bg-transparent border border-slate-200/50 dark:border-slate-800 rounded-xl text-xs flex justify-between items-center">
                    <div className="space-y-0.5">
                      <p className="text-[10px] font-semibold text-slate-800 dark:text-slate-200">"{v.transcription}"</p>
                      <span className="text-[8px] text-slate-400">Duration: {v.audioDurationSeconds}s | Language: {String(v.language || '').toUpperCase()} | Mode: {v.type}</span>
                    </div>
                    <span className="text-[8px] text-slate-400">
                      {new Date(v.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ======================================= */}
        {/* TAB 6: AI SYSTEM SETTINGS */}
        {/* ======================================= */}
        {aiTab === 'settings' && (
          <div className="space-y-4 text-xs">
            {/* System Prompts */}
            <div className="space-y-1.5 p-3 bg-transparent border border-slate-200 dark:border-slate-800 rounded-xl">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">AI Processing Model</span>
              <div className="grid grid-cols-2 gap-2 mt-1">
                <button
                  type="button"
                  onClick={() => handleUpdatePrefs('modelMode', 'simulated')}
                  className={`py-2 text-xs font-bold rounded-lg cursor-pointer transition ${
                    preferences.modelMode === 'simulated' 
                      ? 'bg-brand-600 text-white' 
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  Simulated Engine
                </button>
                <button
                  type="button"
                  onClick={() => handleUpdatePrefs('modelMode', 'live-gemini')}
                  className={`py-2 text-xs font-bold rounded-lg cursor-pointer transition ${
                    preferences.modelMode === 'live-gemini' 
                      ? 'bg-brand-600 text-white' 
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  Live Gemini Proxy
                </button>
              </div>
              <p className="text-[9px] text-slate-400 mt-1 leading-normal">
                Live Gemini mode utilizes secure Express proxy variables for authentic generation when keys are supplied, fallback simulation guarantees offline operation.
              </p>
            </div>

            {/* Language Defaults */}
            <div className="space-y-1.5 p-3 bg-transparent border border-slate-200 dark:border-slate-800 rounded-xl">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Preferred Speech Output Language</span>
              <div className="grid grid-cols-3 gap-1.5 mt-1">
                {[
                  { code: 'en' as const, label: 'English' },
                  { code: 'hi' as const, label: 'Hindi (हिंदी)' },
                  { code: 'mr' as const, label: 'Marathi (मराठी)' }
                ].map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => handleUpdatePrefs('preferredLanguage', lang.code)}
                    className={`py-1.5 text-[10px] font-bold rounded-lg cursor-pointer transition ${
                      preferences.preferredLanguage === lang.code
                        ? 'bg-brand-600 text-white'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Voice feedback enable */}
            <div className="flex items-center justify-between p-3 bg-transparent border border-slate-200 dark:border-slate-800 rounded-xl">
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide block">Text-to-Speech Output</span>
                <span className="text-[9px] text-slate-400">Read summarized data out loud</span>
              </div>
              <button
                onClick={() => handleUpdatePrefs('voiceFeedbackEnabled', !preferences.voiceFeedbackEnabled)}
                className={`w-10 h-6 rounded-full p-1 transition-colors cursor-pointer ${preferences.voiceFeedbackEnabled ? 'bg-brand-600' : 'bg-slate-300'}`}
              >
                <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${preferences.voiceFeedbackEnabled ? 'translate-x-4' : 'translate-x-0'}`} />
              </button>
            </div>

            {/* Custom Prompt Override */}
            <div className="space-y-1 p-3 bg-transparent border border-slate-200 dark:border-slate-800 rounded-xl">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide block">Doctor Custom Instruction Prompts</span>
              <textarea
                value={preferences.systemPromptOverride || ''}
                onChange={(e) => handleUpdatePrefs('systemPromptOverride', e.target.value)}
                placeholder="e.g.: Format notes specifically for pediatric cardiology specialty."
                className="w-full h-20 mt-1 px-2.5 py-1.5 premium-card text-[10px] focus:outline-none"
              />
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
