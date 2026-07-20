const fs = require('fs');
let content = fs.readFileSync('src/components/TopNavbar.tsx', 'utf8');
content = content.replace(
  /className="flex items-center gap-2 border-l border-slate-200 dark:border-slate-800 pl-3"/,
  'className="flex items-center gap-2 border-l border-slate-200 dark:border-slate-800 pl-1 sm:pl-3 h-11"'
);
content = content.replace(
  /className="h-8 w-8 rounded-full object-cover border border-slate-200 dark:border-slate-800 flex-shrink-0"/,
  'className="h-9 w-9 sm:h-10 sm:w-10 rounded-full object-cover border border-slate-200 dark:border-slate-800 flex-shrink-0"'
);
fs.writeFileSync('src/components/TopNavbar.tsx', content, 'utf8');
