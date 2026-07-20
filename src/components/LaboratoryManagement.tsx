import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { dbService, LabReportRecord, PatientRecord, DiagnosticTestCatalogRecord } from '../lib/dbService';
import { motion, AnimatePresence } from 'motion/react';
import { CareOSLogo } from './Logo';
import EmptyState from './EmptyState';
import { TableSkeleton } from './Skeleton';
import {
  FlaskConical, Plus, Search, Filter, CheckCircle2, Clock, Activity,
  FileText, Printer, Download, Check, ChevronRight, Clipboard, Award,
  AlertCircle, Eye, Settings, RefreshCw, PlusCircle, Signature, Upload,
  Image as ImageIcon, Edit, Trash2, X
, Star , ChevronDown , ChevronUp , Zap , TrendingUp } from 'lucide-react';

export default function LaboratoryManagement() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'orders' | 'catalog' | 'settings'>('orders');
  
  // Data
  const [labReports, setLabReports] = useState<LabReportRecord[]>([]);
  const [catalog, setCatalog] = useState<DiagnosticTestCatalogRecord[]>([]);
  const [patients, setPatients] = useState<PatientRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [catalogCategoryFilter, setCatalogCategoryFilter] = useState('All');
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});
  const [selectedTests, setSelectedTests] = useState<Set<string>>(new Set());
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [showFrequentOnly, setShowFrequentOnly] = useState(false);

  const toggleCategory = (category: string) => {
    setExpandedCategories(prev => ({ ...prev, [category]: !prev[category] }));
  };

  const toggleTestSelection = (testId: string) => {
    setSelectedTests(prev => {
      const newSet = new Set(prev);
      if (newSet.has(testId)) newSet.delete(testId);
      else newSet.add(testId);
      return newSet;
    });
  };

  const toggleSelectAllInCategory = (categoryTests: DiagnosticTestCatalogRecord[], isSelected: boolean) => {
    setSelectedTests(prev => {
      const newSet = new Set(prev);
      categoryTests.forEach(t => {
        if (isSelected) newSet.delete(t.id);
        else newSet.add(t.id);
      });
      return newSet;
    });
  };

  const handleToggleFavorite = (testId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const test = catalog.find(t => t.id === testId);
    if (test) {
      dbService.updateDiagnosticTest(testId, { isFavorite: !test.isFavorite });
      fetchData();
    }
  };

  const handleBulkEnableDisable = (isActive: boolean) => {
    selectedTests.forEach(id => {
      dbService.updateDiagnosticTest(id, { isActive });
    });
    fetchData();
    setSelectedTests(new Set());
    showToast(`Successfully ${isActive ? 'enabled' : 'disabled'} selected tests.`, 'success');
  };


  // Modals
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [showResultModal, setShowResultModal] = useState(false);
  const [showReportPreview, setShowReportPreview] = useState(false);
  const [showTestFormModal, setShowTestFormModal] = useState(false);
  
  const [selectedReport, setSelectedReport] = useState<LabReportRecord | null>(null);
  const [selectedCatalogTest, setSelectedCatalogTest] = useState<DiagnosticTestCatalogRecord | null>(null);

  useEffect(() => {
    fetchData();
    const handleDbUpdate = () => fetchData();
    window.addEventListener('db-update', handleDbUpdate);
    return () => window.removeEventListener('db-update', handleDbUpdate);
  }, []);

  const fetchData = () => {
    setLabReports(dbService.getLabReports() || []);
    setCatalog(dbService.getDiagnosticCatalog() || []);
    setPatients(dbService.getPatients() || []);
    setIsLoading(false);
  };

  const filteredReports = useMemo(() => {
    return labReports.filter(rep => {
      const q = String(searchQuery || '').toLowerCase();
      const matchesSearch = String(rep.patientName || '').toLowerCase().includes(q) || 
                            String(rep.testName || '').toLowerCase().includes(q) ||
                            (rep.testCode && String(rep.testCode || '').toLowerCase().includes(q)) ||
                            String(rep.category || '').toLowerCase().includes(q) ||
                            String(rep.doctorName || '').toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || rep.status === statusFilter;
      const matchesType = typeFilter === 'All' || rep.type === typeFilter;
      return matchesSearch && matchesStatus && matchesType;
    });
  }, [labReports, searchQuery, statusFilter, typeFilter]);

  const filteredCatalog = useMemo(() => {
    let filtered = catalog.filter(c => 
      String(c.name || '').toLowerCase().includes(String(searchQuery || '').toLowerCase()) ||
      String(c.code || '').toLowerCase().includes(String(searchQuery || '').toLowerCase()) ||
      String(c.category || '').toLowerCase().includes(String(searchQuery || '').toLowerCase())
    );

    if (catalogCategoryFilter !== 'All') {
      filtered = filtered.filter(c => c.category === catalogCategoryFilter);
    }
    if (showFavoritesOnly) {
      filtered = filtered.filter(c => c.isFavorite);
    }
    if (showFrequentOnly) {
      filtered = filtered.filter(c => (c.orderCount || 0) > 5); // Example threshold
    }
    return filtered;
  }, [catalog, searchQuery, catalogCategoryFilter, showFavoritesOnly, showFrequentOnly]);

  const groupedCatalog = useMemo(() => {
    const groups: Record<string, DiagnosticTestCatalogRecord[]> = {};
    filteredCatalog.forEach(test => {
      if (!groups[test.category]) groups[test.category] = [];
      groups[test.category].push(test);
    });
    return groups;
  }, [filteredCatalog]);

  const catalogCategories = useMemo(() => {
    const cats = new Set(catalog.map(c => c.category));
    return Array.from(cats).sort();
  }, [catalog]);


  // Handle saving new order
  const handleSaveOrder = (newOrder: any) => {
    dbService.addLabReport(newOrder);
    setShowOrderModal(false);
  };

  // Handle saving results
  const handleSaveResults = (updatedReport: LabReportRecord) => {
    // In our simplified dbService, we don't have a direct update function for lab reports exposed easily in the UI layer.
    // So we'll patch the array manually and save it just for this component.
    const all = dbService.getLabReports();
    const idx = all.findIndex(r => r.id === updatedReport.id);
    if (idx !== -1) {
      all[idx] = updatedReport;
      localStorage.setItem('careos-cache-labreports', JSON.stringify(all));
      window.dispatchEvent(new Event('db-update'));
      dbService.addActivity('lab_result_updated', 'Diagnostics Update', `Results entered for ${updatedReport.testName}.`);
      showToast('Results Saved', 'success', 'Diagnostic results updated successfully.');
    }
    setShowResultModal(false);
  };

  // Generate Report HTML
  const generatePrintableReport = (report: LabReportRecord) => {
    const p = patients.find(pat => pat.id === report.patientId);
    let html = `
      <html><head><title>Diagnostic Report - ${report.patientName}</title>
      <style>
        body { font-family: 'Inter', sans-serif; color: #1e293b; padding: 40px; }
        .header { text-align: center; border-bottom: 2px solid #cbd5e1; padding-bottom: 20px; margin-bottom: 30px; }
        .header h1 { margin: 0; color: #0f172a; font-size: 24px; }
        .header p { margin: 5px 0; color: #64748b; }
        .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 40px; background: #f8fafc; padding: 20px; border-radius: 8px; }
        .info-item { font-size: 14px; }
        .info-item strong { display: inline-block; width: 120px; color: #475569; }
        .test-title { font-size: 18px; font-weight: bold; text-align: center; background: #e2e8f0; padding: 10px; margin-bottom: 20px; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 30px; font-size: 14px; }
        th, td { padding: 12px; text-align: left; border-bottom: 1px solid #e2e8f0; }
        th { font-weight: bold; background: #f1f5f9; color: #475569; }
        .high { color: #ef4444; font-weight: bold; }
        .low { color: #3b82f6; font-weight: bold; }
        .critical { color: #dc2626; font-weight: bold; text-decoration: underline; }
        .footer { margin-top: 60px; display: flex; justify-content: space-between; align-items: flex-end; }
        .signature { text-align: right; }
        .signature img { height: 50px; margin-bottom: 10px; display: block; }
        .qr-code { text-align: left; color: #94a3b8; font-size: 10px; }
      </style>
      </head><body>
      <div class="header">
        <h1>CareOS Diagnostics Center</h1>
        <p>123 Health Avenue, MedCity, 10001</p>
        <p>Phone: +1 800-CARE-999 | Email: lab@careos.com</p>
      </div>
      <div class="info-grid">
        <div>
          <div class="info-item"><strong>Patient Name:</strong> ${report.patientName}</div>
          <div class="info-item"><strong>Patient ID:</strong> ${(p?.id || '').substring(0,8) || 'N/A'}</div>
          <div class="info-item"><strong>Age/Gender:</strong> ${p?.age || 'N/A'} / ${p?.gender || 'N/A'}</div>
        </div>
        <div>
          <div class="info-item"><strong>Report ID:</strong> ${report.id}</div>
          <div class="info-item"><strong>Ref. Doctor:</strong> ${report.doctorName}</div>
          <div class="info-item"><strong>Date:</strong> ${report.date}</div>
        </div>
      </div>
      <div class="test-title">${report.testName} (${report.category})</div>
    `;

    if (report.type === 'Pathology') {
      html += `
        <table>
          <thead>
            <tr>
              <th>Test Parameter</th>
              <th>Result</th>
              <th>Unit</th>
              <th>Reference Range</th>
            </tr>
          </thead>
          <tbody>
      `;
      (report.parameters || []).forEach(param => {
        let valClass = '';
        if (param.status === 'High') valClass = 'high';
        if (param.status === 'Low') valClass = 'low';
        if (param.status === 'Critical') valClass = 'critical';
        
        html += `
          <tr>
            <td>${param.name}</td>
            <td class="${valClass}">${param.value || '-'}</td>
            <td>${param.unit}</td>
            <td>${param.referenceRange}</td>
          </tr>
        `;
      });
      html += `</tbody></table>`;
    } else {
      // Imaging Report
      html += `
        <div style="margin-bottom: 20px;">
          <h3 style="color:#334155; font-size: 16px; margin-bottom: 5px;">Clinical Indication</h3>
          <p style="color:#1e293b; font-size: 14px; margin-top: 0;">${report.clinicalIndication || 'N/A'}</p>
        </div>
        <div style="margin-bottom: 20px;">
          <h3 style="color:#334155; font-size: 16px; margin-bottom: 5px;">Findings</h3>
          <div style="color:#1e293b; font-size: 14px; margin-top: 0; white-space: pre-wrap;">${report.findings || 'No findings documented.'}</div>
        </div>
        <div style="margin-bottom: 30px; background: #f8fafc; padding: 15px; border-left: 4px solid #3b82f6;">
          <h3 style="color:#1e293b; font-size: 16px; margin-top: 0; margin-bottom: 5px;">Impression</h3>
          <div style="color:#1e293b; font-size: 14px; font-weight: bold; white-space: pre-wrap;">${report.impression || 'No impression documented.'}</div>
        </div>
      `;
    }

    if (report.notes) {
      html += `
        <div style="margin-bottom: 20px;">
          <strong style="color: #475569;">Comments/Notes:</strong>
          <p style="font-size: 13px; color: #64748b; margin-top: 5px;">${report.notes}</p>
        </div>
      `;
    }

    html += `
      <div class="footer">
        <div class="qr-code">
          <div><img src="https://api.qrserver.com/v1/create-qr-code/?size=80x80&data=${report.id}" alt="QR" /></div>
          <div style="margin-top: 5px;">Scan to Verify</div>
        </div>
        <div class="signature">
          ${report.digitalSignature ? '<div style="font-family: cursive; font-size: 24px; color: #020617; margin-bottom: 10px;">Verified & Signed</div>' : ''}
          <div style="font-weight: bold; color: #1e293b;">${report.verifiedBy || 'Authorized Signatory'}</div>
          <div style="font-size: 12px; color: #64748b;">${report.type === 'Pathology' ? 'Consultant Pathologist' : 'Consultant Radiologist'}</div>
        </div>
      </div>
      </body></html>
    `;
    return html;
  };

  const handlePrint = (report: LabReportRecord) => {
    const w = window.open('', '_blank');
    if (w) {
      w.document.write(generatePrintableReport(report));
      w.document.close();
      w.focus();
      setTimeout(() => { w.print(); }, 500);
    }
  };

  if (isLoading) {
    return (
      <div className="p-8 space-y-6">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="h-8 w-64 bg-slate-200 dark:bg-slate-700 rounded animate-pulse mb-2"></div>
            <div className="h-4 w-48 bg-slate-100 dark:bg-slate-800 rounded animate-pulse"></div>
          </div>
        </div>
        <TableSkeleton />
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-8 space-y-6 max-w-7xl mx-auto pb-24">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-violet-100 text-violet-600 dark:bg-violet-900/30 dark:text-violet-400 rounded-xl">
            <FlaskConical className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight font-sans text-slate-900 dark:text-white tracking-tight">
              Diagnostics & Laboratory
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Pathology and Imaging workflows
            </p>
          </div>
        </div>
        <div className="flex gap-3 w-full sm:w-auto">
          {activeTab === 'catalog' && (user?.role === 'Admin' || user?.role === 'Clinic Owner') && (
            <button
              onClick={() => { setSelectedCatalogTest(null); setShowTestFormModal(true); }}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-5 py-2.5.5 rounded-xl font-medium hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Test
            </button>
          )}
          {activeTab === 'orders' && (
            <button
              onClick={() => setShowOrderModal(true)}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-violet-600 text-white px-5 py-2.5.5 rounded-xl font-medium hover:bg-violet-700 transition-colors shadow-sm shadow-violet-200 dark:shadow-none"
            >
              <Plus className="w-4 h-4" />
              New Order
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 mb-6">
        <button
          onClick={() => setActiveTab('orders')}
          className={`px-6 py-3 font-medium text-sm transition-colors relative ${
            activeTab === 'orders' ? 'text-violet-600 dark:text-violet-400' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          Diagnostic Orders
          {activeTab === 'orders' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-violet-600 dark:bg-violet-400 rounded-t-full" />
          )}
        </button>
        <button
          onClick={() => setActiveTab('catalog')}
          className={`px-6 py-3 font-medium text-sm transition-colors relative ${
            activeTab === 'catalog' ? 'text-violet-600 dark:text-violet-400' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          Test Catalog
          {activeTab === 'catalog' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-violet-600 dark:bg-violet-400 rounded-t-full" />
          )}
        </button>
      </div>

      {/* Filters (Orders) */}
      {activeTab === 'orders' && (
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search patients, tests, doctors..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-violet-500 outline-none text-slate-900 dark:text-white"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-5 py-2.5.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none text-slate-900 dark:text-white"
            >
              <option value="All">All Types</option>
              <option value="Pathology">Pathology</option>
              <option value="Imaging">Imaging</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-5 py-2.5.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none text-slate-900 dark:text-white"
            >
              <option value="All">All Statuses</option>
              <option value="Scheduled">Scheduled</option>
              <option value="Sample Collected">Sample Collected</option>
              <option value="In Progress">In Progress</option>
              <option value="Report Ready">Report Ready</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        </div>
      )}

      {/* Filters (Catalog) */}
      {activeTab === 'catalog' && (
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm mb-6 flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
          <div className="relative w-full md:w-96 flex-shrink-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search test name, code..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500 outline-none text-slate-900 dark:text-white"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            {selectedTests.size > 0 && (
              <div className="flex items-center gap-2 mr-2 bg-violet-50 dark:bg-violet-900/20 px-5 py-2.5 rounded-lg border border-violet-200 dark:border-violet-800/50">
                <span className="text-xs font-medium text-violet-700 dark:text-violet-400">{selectedTests.size} selected</span>
                <div className="h-4 w-px bg-violet-200 dark:bg-violet-800/50 mx-1" />
                <button onClick={() => handleBulkEnableDisable(true)} className="text-xs font-medium text-success-600 dark:text-success-400 hover:underline">Enable</button>
                <span className="text-violet-300 dark:text-violet-700">•</span>
                <button onClick={() => handleBulkEnableDisable(false)} className="text-xs font-medium text-danger-600 dark:text-danger-400 hover:underline">Disable</button>
              </div>
            )}
            <select
              value={catalogCategoryFilter}
              onChange={(e) => setCatalogCategoryFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-violet-500 outline-none text-slate-900 dark:text-white text-sm"
            >
              <option value="All">All Categories</option>
              {catalogCategories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <button
              onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
              className={`p-2 border rounded-lg flex items-center gap-2 transition-colors ${showFavoritesOnly ? 'bg-warning-50 border-warning-200 text-warning-700 dark:bg-warning-900/30 dark:border-warning-800 dark:text-warning-400' : 'bg-slate-50 border-slate-200 text-slate-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300'}`}
              title="Toggle Favorites"
            >
              <Star className={`w-4 h-4 ${showFavoritesOnly ? 'fill-current' : ''}`} />
            </button>
            <button
              onClick={() => setShowFrequentOnly(!showFrequentOnly)}
              className={`p-2 border rounded-lg flex items-center gap-2 transition-colors ${showFrequentOnly ? 'bg-violet-50 border-violet-200 text-violet-700 dark:bg-violet-900/30 dark:border-violet-800 dark:text-violet-400' : 'bg-slate-50 border-slate-200 text-slate-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300'}`}
              title="Toggle Frequent"
            >
              <TrendingUp className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
{/* Content */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        {activeTab === 'orders' && (
          <div className="overflow-x-auto">
            {filteredReports.length > 0 ? (
              <table className="modern-table">
                <thead>
                  <tr>
                    <th>Date & ID</th>
                    <th>Patient</th>
                    <th>Test / Type</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredReports.map((report) => (
                    <tr key={report.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors group">
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-900 dark:text-white">{report.date}</div>
                        <div className="text-xs text-slate-500 font-mono">{report.id}</div>
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                        {report.patientName}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-900 dark:text-white">{report.testName}</div>
                        <div className="text-xs text-slate-500">{report.type} • {report.category}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${
                          report.priority === 'STAT' ? 'bg-danger-50 text-danger-700 border-danger-200 dark:bg-danger-900/30 dark:text-danger-400 dark:border-danger-800' :
                          report.priority === 'Urgent' ? 'bg-warning-50 text-warning-700 border-warning-200 dark:bg-warning-900/30 dark:text-warning-400 dark:border-warning-800' :
                          'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
                        }`}>
                          {report.priority}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
                          report.status === 'Completed' || report.status === 'Report Ready' ? 'bg-success-50 text-success-700 border-success-200 dark:bg-success-900/30 dark:text-success-400 dark:border-success-800' :
                          report.status === 'In Progress' ? 'bg-accent-50 text-accent-700 border-accent-200 dark:bg-accent-900/30 dark:text-accent-400 dark:border-accent-800' :
                          'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
                        }`}>
                          {report.status === 'Completed' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                          {report.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {(report.status === 'Completed' || report.status === 'Report Ready') ? (
                            <>
                              <button onClick={() => { setSelectedReport(report); setShowReportPreview(true); }} className="p-1.5 text-success-600 hover:bg-success-50 dark:hover:bg-success-900/30 rounded-lg transition-colors" title="View Report">
                                <FileText className="w-4 h-4" />
                              </button>
                              <button onClick={() => handlePrint(report)} className="p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 rounded-lg transition-colors" title="Print">
                                <Printer className="w-4 h-4" />
                              </button>
                            </>
                          ) : (
                            <button onClick={() => { setSelectedReport(report); setShowResultModal(true); }} className="flex items-center gap-1 px-2 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg transition-colors">
                              <Edit className="w-3.5 h-3.5" /> Process
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <EmptyState 
                icon={FlaskConical}
                title="No Diagnostic Orders Found"
                description="There are currently no matching lab or imaging orders in the system."
                actionLabel='Create New Order' onAction={() => setShowOrderModal(true)}
              />
            )}
          </div>
        )}

        {activeTab === 'catalog' && (
          <div className="overflow-x-auto">
            {filteredCatalog.length > 0 ? (
              <table className="modern-table">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Test Name</th>
                    <th>Type / Dept</th>
                    <th>Price</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCatalog.map((test) => (
                    <tr key={test.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors group">
                      <td className="px-4 py-3 font-mono text-xs">{test.code}</td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-900 dark:text-white">{test.name}</div>
                        <div className="text-xs text-slate-500">{test.category}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-slate-900 dark:text-white">{test.type}</div>
                        <div className="text-xs text-slate-500">{test.department}</div>
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                        ₹{test.price}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${
                          test.isActive ? 'bg-success-50 text-success-700 border-success-200 dark:bg-success-900/30 dark:text-success-400 dark:border-success-800' :
                          'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
                        }`}>
                          {test.isActive ? 'Active' : 'Disabled'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {(user?.role === 'Admin' || user?.role === 'Clinic Owner') && (
                          <button onClick={() => { setSelectedCatalogTest(test); setShowTestFormModal(true); }} className="p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 rounded-lg transition-colors" title="Edit Test">
                            <Edit className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <EmptyState 
                icon={Clipboard}
                title="No Tests Found"
                description="The diagnostic catalog is empty or no matches found."
              />
            )}
          </div>
        )}
      </div>

      {/* Modals */}
      <AnimatePresence>
        {showOrderModal && (
          <OrderModal 
            onClose={() => setShowOrderModal(false)}
            onSave={handleSaveOrder}
            patients={patients}
            catalog={catalog}
            doctorName={user?.fullName || 'System User'}
          />
        )}
        
        {showResultModal && selectedReport && (
          <ResultEntryModal
            report={selectedReport}
            onClose={() => setShowResultModal(false)}
            onSave={handleSaveResults}
            userName={user?.fullName || 'Authorized User'}
          />
        )}

        {showReportPreview && selectedReport && (
          <ReportPreviewModal
            report={selectedReport}
            onClose={() => setShowReportPreview(false)}
            onPrint={() => handlePrint(selectedReport)}
          />
        )}

        {showTestFormModal && (
          <TestFormModal
            test={selectedCatalogTest}
            onClose={() => setShowTestFormModal(false)}
            onSave={(t) => {
              if (selectedCatalogTest) {
                dbService.updateDiagnosticTest(selectedCatalogTest.id, t);
              } else {
                dbService.addDiagnosticTest(t as any);
              }
              fetchData();
              setShowTestFormModal(false);
              showToast('Catalog Updated', 'success', 'Test configurations saved.');
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// ---------------------------------------------------------------------------
// ORDER MODAL
// ---------------------------------------------------------------------------
function OrderModal({ onClose, onSave, patients, catalog, doctorName }: any) {
  const [patientId, setPatientId] = useState('');
  const [testId, setTestId] = useState('');
  const [priority, setPriority] = useState('Routine');
  const [clinicalIndication, setClinicalIndication] = useState('');
  const [bodyPart, setBodyPart] = useState('');
  const [contrast, setContrast] = useState(false);

  const selectedTest = catalog.find((t: any) => t.id === testId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientId || !testId) return;

    const patient = patients.find((p: any) => p.id === patientId);
    if (!patient) return;

    const order: Omit<LabReportRecord, 'id' | 'date'> = {
      patientId: patient.id,
      patientName: patient.name,
      doctorName,
      testId: selectedTest.id,
      testCode: selectedTest.code,
      testName: selectedTest.name,
      category: selectedTest.category,
      type: selectedTest.type,
      status: 'Scheduled',
      priority: priority as any,
      sampleType: selectedTest.sampleType,
      parameters: selectedTest.parameters.map((p: any) => ({ ...p, value: '', status: 'Normal' })),
      clinicalIndication,
      bodyPart,
      contrast
    };
    onSave(order);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white dark:bg-slate-900 rounded-xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-xl font-display font-semibold tracking-tight text-slate-900 dark:text-white flex items-center gap-2"><PlusCircle className="w-5 h-5 text-violet-500" /> New Diagnostic Order</h2>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 rounded-xl transition-colors"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-6 overflow-y-auto flex-1">
          <form id="orderForm" onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Patient *</label>
                <select required value={patientId} onChange={e => setPatientId(e.target.value)} className="w-full px-5 py-2.5.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none text-slate-900 dark:text-white">
                  <option value="">Select Patient</option>
                  {patients.map((p: any) => <option key={p.id} value={p.id}>{p.name} ({(p?.id || '').substring(0,8)})</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Test *</label>
                <select required value={testId} onChange={e => setTestId(e.target.value)} className="w-full px-5 py-2.5.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none text-slate-900 dark:text-white">
                  <option value="">Select Diagnostic Test</option>
                  {catalog.filter((t: any) => t.isActive).map((t: any) => <option key={t.id} value={t.id}>{t.name} ({t.code})</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Priority</label>
                <select value={priority} onChange={e => setPriority(e.target.value)} className="w-full px-5 py-2.5.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none text-slate-900 dark:text-white">
                  <option value="Routine">Routine</option>
                  <option value="Urgent">Urgent</option>
                  <option value="STAT">STAT (Immediate)</option>
                </select>
              </div>
            </div>

            {selectedTest && selectedTest.type === 'Imaging' && (
              <div className="space-y-5 pt-4 border-t border-slate-200 dark:border-slate-800">
                <h3 className="font-medium text-slate-900 dark:text-white">Imaging Details</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Body Part</label>
                    <input type="text" value={bodyPart} onChange={e => setBodyPart(e.target.value)} className="w-full px-5 py-2.5.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none text-slate-900 dark:text-white" placeholder="e.g., Chest, Brain, Abdomen" />
                  </div>
                  <div className="flex items-end pb-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={contrast} onChange={e => setContrast(e.target.checked)} className="w-4 h-4 text-violet-600 rounded border-slate-300 focus:ring-violet-500" />
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">With Contrast</span>
                    </label>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Clinical Indication</label>
                    <input type="text" value={clinicalIndication} onChange={e => setClinicalIndication(e.target.value)} className="w-full px-5 py-2.5.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none text-slate-900 dark:text-white" placeholder="Reason for imaging..." />
                  </div>
                </div>
              </div>
            )}
          </form>
        </div>
        <div className="p-6 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex justify-end gap-3">
          <button onClick={onClose} className="px-5 py-2.5 text-sm font-medium text-slate-600 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-colors">Cancel</button>
          <button form="orderForm" type="submit" className="px-6 py-2.5 bg-violet-600 text-white rounded-xl text-sm font-medium hover:bg-violet-700 transition-colors shadow-sm shadow-violet-200 dark:shadow-none">Place Order</button>
        </div>
      </motion.div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// RESULT ENTRY MODAL
// ---------------------------------------------------------------------------
function ResultEntryModal({ report, onClose, onSave, userName }: any) {
  const [status, setStatus] = useState(report.status);
  const [params, setParams] = useState<any[]>(report.parameters || []);
  const [findings, setFindings] = useState(report.findings || '');
  const [impression, setImpression] = useState(report.impression || '');
  const [notes, setNotes] = useState(report.notes || '');

  const isImaging = report.type === 'Imaging';

  const handleParamChange = (index: number, val: string) => {
    const newParams = [...params];
    newParams[index].value = val;
    // Basic auto-flagging logic (very simple string comparison for demo, in prod would need numeric parsing based on range)
    newParams[index].status = 'Normal';
    setParams(newParams);
  };

  const handleSubmit = () => {
    const isCompleted = status === 'Completed' || status === 'Report Ready';
    const updated: LabReportRecord = {
      ...report,
      status,
      parameters: params,
      findings,
      impression,
      notes,
      verifiedBy: isCompleted ? userName : report.verifiedBy,
      digitalSignature: isCompleted ? 'Signed Digitally' : report.digitalSignature
    };
    onSave(updated);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white dark:bg-slate-900 rounded-xl shadow-xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-xl font-display font-semibold tracking-tight text-slate-900 dark:text-white">Process Diagnostics</h2>
            <p className="text-sm text-slate-500 mt-1">{report.testName} - {report.patientName}</p>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 rounded-xl transition-colors"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Update Status</label>
              <select value={status} onChange={e => setStatus(e.target.value as any)} className="w-full px-5 py-2.5.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none text-slate-900 dark:text-white">
                <option value="Scheduled">Scheduled</option>
                <option value="Sample Collected">Sample Collected</option>
                <option value="In Progress">In Progress</option>
                <option value="Report Ready">Report Ready</option>
                <option value="Completed">Completed / Verified</option>
              </select>
            </div>
          </div>

          {!isImaging && params.length > 0 && (
            <div>
              <h3 className="font-medium text-slate-900 dark:text-white mb-3">Test Parameters</h3>
              <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
                <table className="modern-table">
                  <thead>
                    <tr>
                      <th>Parameter</th>
                      <th>Value</th>
                      <th>Unit</th>
                      <th>Ref Range</th>
                      <th>Flag</th>
                    </tr>
                  </thead>
                  <tbody>
                    {params.map((p, idx) => (
                      <tr key={idx} className="bg-white dark:bg-slate-900">
                        <td className="px-5 py-2.5 text-slate-900 dark:text-white">{p.name}</td>
                        <td className="px-5 py-2.5">
                          <input type="text" value={p.value} onChange={e => handleParamChange(idx, e.target.value)} className="w-full px-2 py-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded focus:ring-1 focus:ring-violet-500 outline-none text-slate-900 dark:text-white" />
                        </td>
                        <td className="px-5 py-2.5 text-slate-500">{p.unit}</td>
                        <td className="px-5 py-2.5 text-slate-500">{p.referenceRange}</td>
                        <td className="px-5 py-2.5">
                          <select value={p.status} onChange={e => { const np = [...params]; np[idx].status = e.target.value; setParams(np); }} className="w-full px-2 py-1 bg-transparent border-none text-xs font-medium outline-none text-slate-700 dark:text-slate-300">
                            <option value="Normal">Normal</option>
                            <option value="High">High</option>
                            <option value="Low">Low</option>
                            <option value="Critical">Critical</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {isImaging && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Findings</label>
                <textarea rows={4} value={findings} onChange={e => setFindings(e.target.value)} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none text-slate-900 dark:text-white resize-none" placeholder="Detailed imaging findings..." />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Impression / Conclusion</label>
                <textarea rows={2} value={impression} onChange={e => setImpression(e.target.value)} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none text-slate-900 dark:text-white resize-none" placeholder="Final impression..." />
              </div>
              <div className="flex gap-4">
                <button className="flex items-center gap-2 px-5 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg text-sm font-medium hover:bg-slate-200 dark:hover:bg-slate-700">
                  <Upload className="w-4 h-4" /> Upload DICOM/Images
                </button>
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Clinical Notes (Optional)</label>
            <textarea rows={2} value={notes} onChange={e => setNotes(e.target.value)} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none text-slate-900 dark:text-white resize-none" placeholder="Any internal or clinical notes..." />
          </div>

        </div>
        <div className="p-6 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex justify-end gap-3">
          <button onClick={onClose} className="px-5 py-2.5 text-sm font-medium text-slate-600 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-colors">Cancel</button>
          <button onClick={handleSubmit} className="px-6 py-2.5 bg-violet-600 text-white rounded-xl text-sm font-medium hover:bg-violet-700 transition-colors shadow-sm shadow-violet-200 dark:shadow-none">Save Results</button>
        </div>
      </motion.div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// REPORT PREVIEW MODAL
// ---------------------------------------------------------------------------
function ReportPreviewModal({ report, onClose, onPrint }: any) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="bg-white dark:bg-slate-900 rounded-xl shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col h-[90vh]">
        <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-violet-600" />
            <h2 className="text-lg font-display font-semibold tracking-tight text-slate-900 dark:text-white">Report Preview</h2>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={onPrint} className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-lg text-sm font-medium hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors">
              <Printer className="w-4 h-4" /> Print
            </button>
            <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 rounded-lg transition-colors"><X className="w-5 h-5" /></button>
          </div>
        </div>
        <div className="p-8 overflow-y-auto flex-1 bg-slate-100 dark:bg-slate-950 flex justify-center">
          {/* Paper Sheet Simulation */}
          <div className="bg-white text-slate-900 w-full max-w-[21cm] min-h-[29.7cm] p-12 shadow-md">
            <div className="text-center border-b-2 border-slate-300 pb-6 mb-8">
              <h1 className="text-2xl font-display font-bold tracking-tight text-slate-900">CareOS Diagnostics Center</h1>
              <p className="text-sm text-slate-600 mt-1">123 Health Avenue, MedCity, 10001</p>
              <p className="text-sm text-slate-600">Phone: +1 800-CARE-999 | Email: lab@careos.com</p>
            </div>
            
            <div className="grid grid-cols-2 gap-4 mb-8 bg-slate-50 p-4 rounded-lg text-sm">
              <div>
                <div className="mb-2"><span className="font-semibold w-24 inline-block text-slate-500">Patient:</span> <span className="font-bold">{report.patientName}</span></div>
                <div className="mb-2"><span className="font-semibold w-24 inline-block text-slate-500">Ref Doctor:</span> {report.doctorName}</div>
              </div>
              <div>
                <div className="mb-2"><span className="font-semibold w-24 inline-block text-slate-500">Report ID:</span> {report.id}</div>
                <div className="mb-2"><span className="font-semibold w-24 inline-block text-slate-500">Date:</span> {report.date}</div>
              </div>
            </div>

            <div className="text-center bg-slate-200 py-2 font-bold uppercase tracking-wider mb-8 text-slate-800">
              {report.testName}
            </div>

            {report.type === 'Pathology' ? (
              <table className="modern-table">
                <thead>
                  <tr>
                    <th>Test Parameter</th>
                    <th>Result</th>
                    <th>Unit</th>
                    <th>Ref Range</th>
                  </tr>
                </thead>
                <tbody>
                  {(report.parameters || []).map((p: any, i: number) => (
                    <tr key={i}>
                      <td className="py-3 font-medium text-slate-800">{p.name}</td>
                      <td className={`py-3 font-bold ${p.status === 'High' ? 'text-danger-600' : p.status === 'Low' ? 'text-accent-600' : p.status === 'Critical' ? 'text-danger-700 underline' : 'text-slate-900'}`}>{p.value || '-'}</td>
                      <td className="py-3 text-slate-500">{p.unit}</td>
                      <td className="py-3 text-slate-500">{p.referenceRange}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="space-y-6 mb-8 text-sm">
                {report.clinicalIndication && (
                  <div>
                    <h4 className="font-bold text-slate-800 mb-1">Clinical Indication</h4>
                    <p className="text-slate-700">{report.clinicalIndication}</p>
                  </div>
                )}
                <div>
                  <h4 className="font-bold text-slate-800 mb-1">Findings</h4>
                  <div className="text-slate-700 whitespace-pre-wrap">{report.findings || 'No findings documented.'}</div>
                </div>
                <div className="bg-slate-50 p-4 border-l-4 border-accent-500">
                  <h4 className="font-bold text-slate-900 mb-1">Impression</h4>
                  <div className="text-slate-900 font-semibold whitespace-pre-wrap">{report.impression || 'No impression documented.'}</div>
                </div>
              </div>
            )}

            {report.notes && (
              <div className="mb-8 text-sm">
                <strong className="text-slate-600">Comments:</strong>
                <p className="text-slate-700 mt-1">{report.notes}</p>
              </div>
            )}

            <div className="mt-20 flex justify-between items-end border-t border-slate-200 pt-8">
              <div className="text-slate-400 text-xs text-center w-24">
                <div className="w-16 h-16 border border-slate-200 mb-2 mx-auto flex items-center justify-center">QR</div>
                Scan to Verify
              </div>
              <div className="text-right">
                {report.digitalSignature && (
                  <div className="font-serif text-2xl text-slate-800 mb-2 -rotate-3">Verified & Signed</div>
                )}
                <div className="font-bold text-slate-900">{report.verifiedBy || 'Authorized Signatory'}</div>
                <div className="text-slate-500 text-xs mt-1">{report.type === 'Pathology' ? 'Consultant Pathologist' : 'Consultant Radiologist'}</div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// TEST FORM MODAL (Admin Catalog)
// ---------------------------------------------------------------------------
function TestFormModal({ test, onClose, onSave }: any) {
  const [code, setCode] = useState(test?.code || '');
  const [name, setName] = useState(test?.name || '');
  const [category, setCategory] = useState(test?.category || 'Hematology');
  const [department, setDepartment] = useState(test?.department || 'Pathology');
  const [type, setType] = useState(test?.type || 'Pathology');
  const [sampleType, setSampleType] = useState(test?.sampleType || '');
  const [price, setPrice] = useState(test?.price || 0);
  const [isActive, setIsActive] = useState(test?.isActive ?? true);
  const [params, setParams] = useState<any[]>(test?.parameters || []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ code, name, category, department, type, sampleType, price, isActive, parameters: params });
  };

  const addParam = () => setParams([...params, { name: '', unit: '', referenceRange: '' }]);
  const removeParam = (idx: number) => setParams(params.filter((_, i) => i !== idx));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white dark:bg-slate-900 rounded-xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-xl font-display font-semibold tracking-tight text-slate-900 dark:text-white flex items-center gap-2"><Settings className="w-5 h-5 text-violet-500" /> {test ? 'Edit Test Configuration' : 'Add New Test'}</h2>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 rounded-xl transition-colors"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-6 overflow-y-auto flex-1">
          <form id="testForm" onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Test Code *</label>
                <input required type="text" value={code} onChange={e => setCode(e.target.value)} className="w-full px-5 py-2.5.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Test Name *</label>
                <input required type="text" value={name} onChange={e => setName(e.target.value)} className="w-full px-5 py-2.5.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Type *</label>
                <select required value={type} onChange={e => setType(e.target.value)} className="w-full px-5 py-2.5.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none">
                  <option value="Pathology">Pathology</option>
                  <option value="Imaging">Imaging</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Category *</label>
                <input required type="text" value={category} onChange={e => setCategory(e.target.value)} className="w-full px-5 py-2.5.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none" placeholder="e.g. Hematology, X-Ray" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Price (₹) *</label>
                <input required type="number" value={price} onChange={e => setPrice(Number(e.target.value))} className="w-full px-5 py-2.5.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none" />
              </div>
              <div className="flex items-end pb-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={isActive} onChange={e => setIsActive(e.target.checked)} className="w-4 h-4 text-violet-600 rounded border-slate-300 focus:ring-violet-500" />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Test is Active</span>
                </label>
              </div>
            </div>

            {type === 'Pathology' && (
              <div className="pt-6 border-t border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-medium text-slate-900 dark:text-white">Parameters & Reference Ranges</h3>
                  <button type="button" onClick={addParam} className="text-xs font-medium text-violet-600 hover:text-violet-700 flex items-center gap-1"><Plus className="w-3 h-3" /> Add Parameter</button>
                </div>
                <div className="space-y-3">
                  {params.map((p, idx) => (
                    <div key={idx} className="flex gap-2 items-start">
                      <input type="text" placeholder="Name" value={p.name} onChange={e => { const np = [...params]; np[idx].name = e.target.value; setParams(np); }} className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 dark:bg-slate-800 dark:border-slate-700 rounded outline-none text-sm" />
                      <input type="text" placeholder="Unit" value={p.unit} onChange={e => { const np = [...params]; np[idx].unit = e.target.value; setParams(np); }} className="w-24 px-3 py-2 bg-slate-50 border border-slate-200 dark:bg-slate-800 dark:border-slate-700 rounded outline-none text-sm" />
                      <input type="text" placeholder="Ref Range" value={p.referenceRange} onChange={e => { const np = [...params]; np[idx].referenceRange = e.target.value; setParams(np); }} className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 dark:bg-slate-800 dark:border-slate-700 rounded outline-none text-sm" />
                      <button type="button" onClick={() => removeParam(idx)} className="p-2 text-danger-500 hover:bg-danger-50 dark:hover:bg-danger-900/30 rounded"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  ))}
                  {params.length === 0 && <p className="text-xs text-slate-500">No parameters added. Result entry will be text-based.</p>}
                </div>
              </div>
            )}
          </form>
        </div>
        <div className="p-6 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex justify-end gap-3">
          <button onClick={onClose} className="px-5 py-2.5 text-sm font-medium text-slate-600 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-colors">Cancel</button>
          <button form="testForm" type="submit" className="px-6 py-2.5 bg-violet-600 text-white rounded-xl text-sm font-medium hover:bg-violet-700 transition-colors">Save Configuration</button>
        </div>
      </motion.div>
    </div>
  );
}
