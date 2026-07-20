const fs = require('fs');
let content = fs.readFileSync('src/components/DashboardOverview.tsx', 'utf8');

// For notes
content = content.replace(
  /\{notes\.map\(\(note, idx\)/,
  `{notes.length === 0 ? (
                <div className="text-center py-4 text-xs text-slate-400">No active clinical notes.</div>
              ) : notes.map((note, idx)`
);

// For todoTasks
content = content.replace(
  /\{todoTasks\s*\.filter\(t => t\.roles\.includes\(user\?\.role \|\| ''\)\)\s*\.map\(\(t\)/,
  `{todoTasks.filter(t => t.roles.includes(user?.role || '')).length === 0 ? (
                <div className="text-center py-4 text-xs text-slate-400">No tasks assigned for your role.</div>
              ) : todoTasks.filter(t => t.roles.includes(user?.role || '')).map((t)`
);

fs.writeFileSync('src/components/DashboardOverview.tsx', content, 'utf8');
