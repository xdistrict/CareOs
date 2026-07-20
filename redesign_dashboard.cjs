const fs = require('fs');

const path = 'src/components/DashboardOverview.tsx';
let content = fs.readFileSync(path, 'utf8');

// Replace standard table with modern-table
content = content.replace(/<table className="w-full text-left border-collapse">/g, '<table className="modern-table">');
content = content.replace(/<tr className="bg-slate-50\/50 dark:bg-slate-900\/50 border-b border-slate-200\/60 dark:border-slate-800\/60">/g, '<tr>');
content = content.replace(/<th className="[^"]*">/g, '<th>');
content = content.replace(/<td className="[^"]*">/g, '<td>');
content = content.replace(/<tbody className="divide-y divide-slate-100 dark:divide-slate-800\/60">/g, '<tbody>');
content = content.replace(/<td colSpan=\{4\} className="[^"]*">/g, '<td colSpan={4} className="text-center py-12">');

// Colors in charts to use brand
content = content.replace(/stopColor="#4f46e5"/g, 'stopColor="#0ea5a4"');
content = content.replace(/stroke="#4f46e5"/g, 'stroke="#0ea5a4"');

fs.writeFileSync(path, content);
console.log('Dashboard redesigned partly');
