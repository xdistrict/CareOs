/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AnimatePresence, motion } from 'motion/react';
import { useToast } from '../contexts/ToastContext';
import { AlertCircle, CheckCircle, Info, XCircle, X } from 'lucide-react';

export default function ToastContainer() {
  const { toasts, removeToast } = useToast();

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 w-full max-w-sm pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => {
          // Icon mapping
          const Icon = {
            info: Info,
            success: CheckCircle,
            warning: AlertCircle,
            error: XCircle,
          }[toast.type];

          // Colors mapping
          const colors = {
            info: 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100',
            success: 'bg-white dark:bg-slate-900 border-success-200 dark:border-success-800 text-success-800 dark:text-success-100',
            warning: 'bg-white dark:bg-slate-900 border-warning-200 dark:border-warning-800 text-warning-800 dark:text-warning-100',
            error: 'bg-white dark:bg-slate-900 border-danger-200 dark:border-danger-800 text-danger-800 dark:text-danger-100',
          }[toast.type];

          const iconColors = {
            info: 'text-brand-500',
            success: 'text-success-500',
            warning: 'text-warning-500',
            error: 'text-danger-500',
          }[toast.type];

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className={`pointer-events-auto flex gap-3 p-4 rounded-xl border shadow-lg ${colors}`}
            >
              <div className="flex-shrink-0 mt-0.5">
                <Icon className={`h-5 w-5 ${iconColors}`} />
              </div>
              <div className="flex-grow">
                <h4 className="font-medium text-sm leading-5">{toast.message}</h4>
                {toast.description && (
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-4">
                    {toast.description}
                  </p>
                )}
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="flex-shrink-0 self-start p-0.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
