/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import {
  History,
  Search,
  Filter,
  CheckCircle,
  FileCheck,
  AlertTriangle,
  Download
} from 'lucide-react';

export default function AuditLogsView() {
  const { auditLogs } = useAuth();
  const { showToast } = useToast();
  const [filterAction, setFilterAction] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const actionsList = ['all', 'AUTH_SIGN_IN', 'AUTH_SIGN_OUT', 'CLINIC_SWITCH', 'SETTINGS_UPDATE', 'SUPABASE_CONFIG_UPDATE', 'SYSTEM_BOOT'];

  const filteredLogs = auditLogs.filter((log) => {
    const matchesAction = filterAction === 'all' || log.action === filterAction;
    const matchesSearch =
      String(log.userName || '').toLowerCase().includes(String(searchQuery || '').toLowerCase()) ||
      String(log.details || '').toLowerCase().includes(String(searchQuery || '').toLowerCase()) ||
      String(log.userRole || '').toLowerCase().includes(String(searchQuery || '').toLowerCase()) ||
      String(log.action || '').toLowerCase().includes(String(searchQuery || '').toLowerCase());
    return matchesAction && matchesSearch;
  });

  const handleExportCSV = () => {
    showToast('Exporting logs', 'info', 'Preparing HIPAA compliance audit log report...');
    
    setTimeout(() => {
      const headers = 'ID,Timestamp,User Name,Role,Action,Entity,IP Address,Details\n';
      const rows = filteredLogs
        .map(
          (log) =>
            `"${log.id}","${log.createdAt}","${log.userName}","${log.userRole}","${log.action}","${log.entity}","${log.ipAddress}","${log.String(details || '').replace(/"/g, '""')}"`
        )
        .join('\n');

      const file = new Blob([headers + rows], { type: 'text/csv' });
      const element = document.createElement('a');
      element.href = URL.createObjectURL(file);
      element.download = `careos_compliance_audit_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
      showToast('Export Complete!', 'success', 'Saved security logs as CSV format.');
    }, 800);
  };

  return (
    <div className="flex flex-col gap-6 animate-fade-in font-sans">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-150 dark:border-slate-800 pb-5">
        <div>
          <h1 className="font-display text-2xl font-display font-bold tracking-tight text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <History className="h-6 w-6 text-brand-600" />
            <span>Audit Trail & Security Logs</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Immutably indexes all clinical sessions and configuration tweaks. Facilitates compliance audits (HIPAA, HITECH, GDPR).
          </p>
        </div>
        <button
          onClick={handleExportCSV}
          className="flex items-center gap-2 bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white border border-slate-700 dark:border-slate-600 px-5 py-2.5.5 rounded-xl font-semibold text-xs shadow-sm cursor-pointer"
        >
          <Download className="h-4 w-4" />
          <span>Export Compliance Audit CSV</span>
        </button>
      </div>

      {/* Audit Log Filters */}
      <div className="premium-card p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-grow max-w-sm">
          <Search className="absolute left-3.5 h-4 w-4 text-slate-400 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search log triggers, names, or details..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-brand-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-slate-400 flex-shrink-0" />
          <select
            value={filterAction}
            onChange={(e) => setFilterAction(e.target.value)}
            className="bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-700 dark:text-slate-300 px-3.5 py-2 focus:outline-none"
          >
            {actionsList.map((act) => (
              <option key={act} value={act}>
                {String(act || '').replace('all', 'All Audit Actions').replace(/_/g, ' ')}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Logs Directory Table */}
      <div className="premium-card p-6 shadow-sm flex flex-col">
        <div className="overflow-x-auto">
          <table className="modern-table">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 font-semibold uppercase tracking-wider pb-2">
                <th>Audit ID</th>
                <th>Date & Time</th>
                <th>Staff Actor</th>
                <th>Action Code</th>
                <th>Entity</th>
                <th>Transaction description Details</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 text-xs">
                    No matching audit traces found
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => {
                  const actionColor = {
                    SYSTEM_BOOT: 'text-accent-600 dark:text-accent-400 font-bold',
                    AUTH_SIGN_IN: 'text-success-600 dark:text-success-400 font-bold',
                    AUTH_SIGN_OUT: 'text-warning-600 dark:text-warning-400 font-bold',
                    CLINIC_SWITCH: 'text-brand-600 dark:text-brand-400 font-bold',
                    SETTINGS_UPDATE: 'text-purple-600 dark:text-purple-400 font-bold',
                    SUPABASE_CONFIG_UPDATE: 'text-orange-600 dark:text-orange-400 font-bold',
                  }[log.action] || 'text-slate-600';

                  return (
                    <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20">
                      <td className="py-3 font-mono text-[10px] text-slate-400">{log.id}</td>
                      <td className="py-3 text-slate-500 font-mono">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                      <td className="py-3">
                        <span className="font-semibold text-slate-800 dark:text-slate-200 block">{log.userName}</span>
                        <span className="text-[10px] text-slate-400 uppercase tracking-wide">{log.userRole}</span>
                      </td>
                      <td className={`py-3 font-mono text-[10px] ${actionColor}`}>
                        {log.action}
                      </td>
                      <td className="py-3 font-mono text-[10px] text-slate-500">{log.entity}</td>
                      <td className="py-3 text-slate-600 dark:text-slate-300 max-w-[280px] break-words leading-4 font-sans">
                        {log.details}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
