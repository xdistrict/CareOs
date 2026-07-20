const fs = require('fs');
let content = fs.readFileSync('src/components/TopNavbar.tsx', 'utf8');

content = content.replace(
  /className="flex items-center justify-between px-3 py-2 bg-slate-50 dark:bg-slate-800\/60 border border-slate-200 dark:border-slate-700\/60 text-slate-400 rounded-xl text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition-all text-left cursor-pointer w-40 sm:w-48"/,
  'className="flex items-center justify-center sm:justify-between h-11 w-11 sm:w-40 md:w-48 px-0 sm:px-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 text-slate-400 rounded-xl text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition-all text-left cursor-pointer"'
);

fs.writeFileSync('src/components/TopNavbar.tsx', content, 'utf8');
