const fs = require('fs');
const path = 'src/components/Skeleton.tsx';
let content = fs.readFileSync(path, 'utf8');

const tableSkeletonOld = `export function TableSkeleton() {
  return (
    <div className="bg-white/80 dark:bg-slate-900/60 border border-slate-200/50 dark:border-slate-800/50 rounded-xl overflow-hidden backdrop-blur-md shadow-sm w-full">
      <div className="bg-slate-50/50 dark:bg-slate-800/30 p-4 border-b border-slate-100 dark:border-slate-800/50 flex gap-4">
        <Skeleton className="h-4 w-1/4" />
        <Skeleton className="h-4 w-1/4" />
        <Skeleton className="h-4 w-1/4" />
        <Skeleton className="h-4 w-1/4" />
      </div>
      {[...Array(5)].map((_, i) => (
        <div key={i} className="p-4 border-b border-slate-100/50 dark:border-slate-800/30 flex gap-4">
          <Skeleton className="h-4 w-1/4" />
          <Skeleton className="h-4 w-1/4" />
          <Skeleton className="h-4 w-1/4" />
          <Skeleton className="h-4 w-1/4" />
        </div>
      ))}
    </div>
  );
}`;

const tableSkeletonNew = `export function TableSkeleton({ rows = 5, cols = 4 }: { rows?: number; cols?: number }) {
  return (
    <div className="bg-white/80 dark:bg-slate-900/60 border border-slate-200/50 dark:border-slate-800/50 rounded-xl overflow-hidden backdrop-blur-md shadow-sm w-full">
      <div className="bg-slate-50/50 dark:bg-slate-800/30 p-4 border-b border-slate-100 dark:border-slate-800/50 flex gap-4">
        {[...Array(cols)].map((_, i) => (
           <Skeleton key={\`h-\${i}\`} className="h-4 flex-1" />
        ))}
      </div>
      {[...Array(rows)].map((_, i) => (
        <div key={i} className="p-4 border-b border-slate-100/50 dark:border-slate-800/30 flex gap-4">
          {[...Array(cols)].map((_, j) => (
            <Skeleton key={\`c-\${i}-\${j}\`} className="h-4 flex-1" />
          ))}
        </div>
      ))}
    </div>
  );
}`;

content = content.replace(tableSkeletonOld, tableSkeletonNew);
fs.writeFileSync(path, content);
console.log('Fixed Skeleton.tsx');
