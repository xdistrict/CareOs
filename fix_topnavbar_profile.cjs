const fs = require('fs');
let content = fs.readFileSync('src/components/TopNavbar.tsx', 'utf8');

content = content.replace(
  /\{\/\* USER PROFILE INFO BADGE \*\/\}[\s\S]*?\{user && \(\s*<div className="flex items-center gap-2 border-l border-slate-200 dark:border-slate-800 pl-1 sm:pl-3 h-11">/m,
  `{/* USER PROFILE INFO BADGE */}
        {user && (
          <div className="hidden sm:flex items-center gap-2 border-l border-slate-200 dark:border-slate-800 pl-3 h-11">`
);

fs.writeFileSync('src/components/TopNavbar.tsx', content, 'utf8');
