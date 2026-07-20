const fs = require('fs');

// AuthView - import Check
let auth = fs.readFileSync('src/components/AuthView.tsx', 'utf8');
if (!auth.includes('import { Check')) {
  auth = auth.replace(/import \{ ([^}]+) \} from 'lucide-react';/, "import { $1, Check } from 'lucide-react';");
}
fs.writeFileSync('src/components/AuthView.tsx', auth);

// BillingManagement - remove rows/cols from Skeleton
let billing = fs.readFileSync('src/components/BillingManagement.tsx', 'utf8');
billing = billing.replace(/<Skeleton rows=\{[0-9]+\} cols=\{[0-9]+\} \/>/g, '<Skeleton />');
fs.writeFileSync('src/components/BillingManagement.tsx', billing);

// DashboardOverview - totalAmount to amount
let dashboard = fs.readFileSync('src/components/DashboardOverview.tsx', 'utf8');
dashboard = dashboard.replace(/totalAmount/g, 'amount');
fs.writeFileSync('src/components/DashboardOverview.tsx', dashboard);

// Fix other skeletons just in case the regex missed them (maybe spacing?)
function fixSkeleton(filePath) {
    if (!fs.existsSync(filePath)) return;
    let content = fs.readFileSync(filePath, 'utf8');
    content = content.replace(/<Skeleton\s+rows=\{[0-9]+\}\s+cols=\{[0-9]+\}\s*\/>/g, '<Skeleton />');
    fs.writeFileSync(filePath, content);
}
fixSkeleton('src/components/InventoryManagement.tsx');
fixSkeleton('src/components/LaboratoryManagement.tsx');
fixSkeleton('src/components/PatientsManagement.tsx');

// Sidebar.tsx - Nurse -> Assistant
let sidebar = fs.readFileSync('src/components/Sidebar.tsx', 'utf8');
sidebar = sidebar.replace(/"Nurse"/g, '"Assistant"');
fs.writeFileSync('src/components/Sidebar.tsx', sidebar);

// TopNavbar.tsx
let topNavbar = fs.readFileSync('src/components/TopNavbar.tsx', 'utf8');
topNavbar = topNavbar.replace(/new Date\(b\.date\)/g, '(b.date ? new Date(b.date).getTime() : 0)');
topNavbar = topNavbar.replace(/new Date\(a\.date\)/g, '(a.date ? new Date(a.date).getTime() : 0)');
fs.writeFileSync('src/components/TopNavbar.tsx', topNavbar);

console.log('Fixed more lint issues');
