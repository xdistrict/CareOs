import React from 'react';

export function Skeleton({ className = '' }: { className?: string }) {
  return (
    <div className={`animate-pulse bg-slate-200/60 dark:bg-slate-800/60 rounded-lg ${className}`} />
  );
}

export function StatSkeleton() {
  return (
    <div className="bg-white/80 dark:bg-slate-900/60 border border-slate-200/50 dark:border-slate-800/50 rounded-xl p-6 backdrop-blur-md shadow-sm w-full space-y-4">
      <div className="flex items-center gap-4">
        <Skeleton className="h-10 w-10 rounded-full" />
        <div className="space-y-2 flex-1">
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-3 w-1/4" />
        </div>
      </div>
      <div className="space-y-2 pt-4">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-5/6" />
        <Skeleton className="h-3 w-4/6" />
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 5, cols = 4 }: { rows?: number; cols?: number }) {
  return (
    <div className="bg-white/80 dark:bg-slate-900/60 border border-slate-200/50 dark:border-slate-800/50 rounded-xl overflow-hidden backdrop-blur-md shadow-sm w-full">
      <div className="bg-slate-50/50 dark:bg-slate-800/30 p-4 border-b border-slate-100 dark:border-slate-800/50 flex gap-4">
        {[...Array(cols)].map((_, i) => (
           <Skeleton key={`h-${i}`} className="h-4 flex-1" />
        ))}
      </div>
      {[...Array(rows)].map((_, i) => (
        <div key={i} className="p-4 border-b border-slate-100/50 dark:border-slate-800/30 flex gap-4">
          {[...Array(cols)].map((_, j) => (
            <Skeleton key={`c-${i}-${j}`} className="h-4 flex-1" />
          ))}
        </div>
      ))}
    </div>
  );
}
