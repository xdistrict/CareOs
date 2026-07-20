const fs = require('fs');

let dashboard = fs.readFileSync('src/components/DashboardOverview.tsx', 'utf8');
dashboard = dashboard.replace(/a\.date\.startsWith/g, '(a.date || "").startsWith');
dashboard = dashboard.replace(/i\.date\.startsWith/g, '(i.date || "").startsWith');
fs.writeFileSync('src/components/DashboardOverview.tsx', dashboard);
console.log('Fixed startsWith');
