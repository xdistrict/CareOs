/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ErrorLog {
  id: string;
  timestamp: string;
  type: 'frontend' | 'api' | 'database' | 'auth';
  message: string;
  stack?: string;
  userId?: string;
  clinicId?: string;
}

/**
 * Retrieves all saved error logs from persistent client-side storage.
 */
export const getErrorLogs = (): ErrorLog[] => {
  try {
    const logs = localStorage.getItem('careos-error-logs');
    return logs ? JSON.parse(logs) : [];
  } catch (e) {
    return [];
  }
};

/**
 * Saves error logs securely to localStorage.
 */
export const saveErrorLogs = (logs: ErrorLog[]) => {
  try {
    localStorage.setItem('careos-error-logs', JSON.stringify(logs.slice(0, 100)));
  } catch (e) {
    console.error('Failed to save error logs to localStorage:', e);
  }
};

/**
 * Core utility to log clinical, API, database, and authentication exceptions.
 */
export const logError = (
  type: 'frontend' | 'api' | 'database' | 'auth',
  message: string,
  stack?: string,
  userId?: string,
  clinicId?: string,
  isSimulated?: boolean
): ErrorLog => {
  const newLog: ErrorLog = {
    id: `err-${Math.random().toString(36).substring(2, 9)}`,
    timestamp: new Date().toISOString(),
    type,
    message,
    stack,
    userId: userId || 'anonymous',
    clinicId: clinicId || 'none',
  };

  const logs = getErrorLogs();
  logs.unshift(newLog);
  saveErrorLogs(logs);

  if (isSimulated) {
    console.warn(`[CareOS ${String(type || '').toUpperCase()} Simulated Error]: ${message}`, stack || '');
  } else {
    console.error(`[CareOS ${String(type || '').toUpperCase()} Error]: ${message}`, stack || '');
  }

  // Dispatch global window custom event so UI dashboards can listen for real-time updates
  if (typeof window !== 'undefined') {
    const event = new CustomEvent('careos-error-logged', { detail: newLog });
    window.dispatchEvent(event);
  }

  return newLog;
};

/**
 * Clears the error cache.
 */
export const clearErrorLogs = () => {
  saveErrorLogs([]);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('careos-error-logged', { detail: null }));
  }
};
