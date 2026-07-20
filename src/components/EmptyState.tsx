/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LucideIcon } from 'lucide-react';
import { motion } from 'motion/react';
import { CareOSSymbol } from './Logo';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="flex flex-col items-center justify-center text-center p-8 sm:p-12 rounded-xl bg-slate-100/30 dark:bg-slate-900/10 w-full"
    >
      <div className="p-4 rounded-full bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 mb-5 shadow-sm border border-slate-200/50 dark:border-slate-700/50 flex items-center justify-center">
        {Icon ? (
          <Icon className="h-8 w-8" />
        ) : (
          <>
            <div className="block dark:hidden">
              <CareOSSymbol colorTheme="light" className="h-8 w-8" />
            </div>
            <div className="hidden dark:block">
              <CareOSSymbol colorTheme="dark" className="h-8 w-8" />
            </div>
          </>
        )}
      </div>
      <h3 className="text-base font-semibold tracking-tight text-slate-900 dark:text-white">
        {title}
      </h3>
      <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mt-1.5 leading-relaxed font-sans">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="premium-button btn-primary"
        >
          {actionLabel}
        </button>
      )}
    </motion.div>
  );
}
