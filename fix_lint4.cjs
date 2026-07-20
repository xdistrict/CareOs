const fs = require('fs');

// DashboardOverview
let dashboard = fs.readFileSync('src/components/DashboardOverview.tsx', 'utf8');
dashboard = dashboard.replace(/as const as const/g, 'as const');
fs.writeFileSync('src/components/DashboardOverview.tsx', dashboard);

console.log('Fixed final final lint issues');
