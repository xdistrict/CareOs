const fs = require('fs');

const path = 'src/components/DashboardOverview.tsx';
let content = fs.readFileSync(path, 'utf8');

// The original card:
// <div key={i} className="premium-card p-5 relative overflow-hidden group">
// <div className="flex justify-between items-start mb-4">
//   <div className={`p-3 rounded-2xl bg-${stat.color}-50 dark:bg-${stat.color}-500/10 text-${stat.color}-600 dark:text-${stat.color}-400 ring-1 ring-${stat.color}-500/20`}>

content = content.replace(/<div key=\{i\} className="premium-card p-5 relative overflow-hidden group">/g, '<div key={i} className="premium-card p-6 relative overflow-hidden group flex flex-col justify-between">');
content = content.replace(/<div className="flex justify-between items-start mb-4">/g, '<div className="flex justify-between items-start mb-6">');
content = content.replace(/className=\{`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full[^`]*`\}/g, "className={`flex items-center gap-1 text-[13px] font-semibold px-2.5 py-1 rounded-full ${stat.trend === 'up' ? 'text-success-700 bg-success-50 dark:text-success-400 dark:bg-success-500/10' : stat.trend === 'down' ? 'text-danger-700 bg-danger-50 dark:text-danger-400 dark:bg-danger-500/10' : 'text-slate-700 bg-slate-100 dark:text-slate-400 dark:bg-slate-800'}`}");

content = content.replace(/<p className="text-2xl sm:text-3xl font-display font-bold text-slate-900 dark:text-white mt-1">/g, '<p className="text-3xl sm:text-4xl font-display font-bold text-slate-900 dark:text-white mt-2 tracking-tight">');
content = content.replace(/<h3 className="text-slate-500 dark:text-slate-400 text-sm font-medium">\{stat.title\}<\/h3>/g, '<h3 className="text-slate-500 dark:text-slate-400 text-[15px] font-medium">{stat.title}</h3>');

fs.writeFileSync(path, content);
console.log('Fixed dashboard cards');
