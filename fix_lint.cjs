const fs = require('fs');

// Fix Sidebar.tsx
let sidebar = fs.readFileSync('src/components/Sidebar.tsx', 'utf8');
sidebar = sidebar.replace(/logout/g, 'signOut');
sidebar = sidebar.replace(/"Nurse"/g, '"Assistant"');
fs.writeFileSync('src/components/Sidebar.tsx', sidebar);

// Fix TopNavbar.tsx
let topNavbar = fs.readFileSync('src/components/TopNavbar.tsx', 'utf8');
topNavbar = topNavbar.replace(/currentClinic/g, 'activeClinic');
topNavbar = topNavbar.replace(/isOnline/g, 'supabaseConfig.isConnected');
topNavbar = topNavbar.replace(/new Date\(b\.date\)/g, 'new Date(b.date || 0).getTime()');
topNavbar = topNavbar.replace(/new Date\(a\.date\)/g, 'new Date(a.date || 0).getTime()');
topNavbar = topNavbar.replace(/dbService\.clearNotifications\(\)/g, 'dbService.clearAllNotifications()');
fs.writeFileSync('src/components/TopNavbar.tsx', topNavbar);

// Fix Skeleton.tsx rows/cols issues in InventoryManagement, LaboratoryManagement, PatientsManagement
let inventory = fs.readFileSync('src/components/InventoryManagement.tsx', 'utf8');
inventory = inventory.replace(/<Skeleton rows=\{[0-9]+\} cols=\{[0-9]+\} \/>/g, '<Skeleton />');
fs.writeFileSync('src/components/InventoryManagement.tsx', inventory);

let lab = fs.readFileSync('src/components/LaboratoryManagement.tsx', 'utf8');
lab = lab.replace(/<Skeleton rows=\{[0-9]+\} cols=\{[0-9]+\} \/>/g, '<Skeleton />');
fs.writeFileSync('src/components/LaboratoryManagement.tsx', lab);

let patients = fs.readFileSync('src/components/PatientsManagement.tsx', 'utf8');
patients = patients.replace(/<Skeleton rows=\{[0-9]+\} cols=\{[0-9]+\} \/>/g, '<Skeleton />');
fs.writeFileSync('src/components/PatientsManagement.tsx', patients);

// Fix DashboardOverview.tsx Variants type
let dashboard = fs.readFileSync('src/components/DashboardOverview.tsx', 'utf8');
dashboard = dashboard.replace(/type: 'spring',/g, 'type: "spring" as const,');
fs.writeFileSync('src/components/DashboardOverview.tsx', dashboard);

console.log('Fixed linter errors');
