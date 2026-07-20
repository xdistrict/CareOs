const fs = require('fs');

// TableSkeleton
function fixTableSkeleton(filePath) {
    if (!fs.existsSync(filePath)) return;
    let content = fs.readFileSync(filePath, 'utf8');
    content = content.replace(/<TableSkeleton rows=\{[0-9]+\} cols=\{[0-9]+\} \/>/g, '<TableSkeleton />');
    fs.writeFileSync(filePath, content);
}
fixTableSkeleton('src/components/BillingManagement.tsx');
fixTableSkeleton('src/components/InventoryManagement.tsx');
fixTableSkeleton('src/components/LaboratoryManagement.tsx');
fixTableSkeleton('src/components/PatientsManagement.tsx');

// TopNavbar
let topNavbar = fs.readFileSync('src/components/TopNavbar.tsx', 'utf8');
topNavbar = topNavbar.replace(/new Date\(b\.createdAt\)\.getTime\(\) \- new Date\(a\.createdAt\)\.getTime\(\)/g, '(b.createdAt ? new Date(b.createdAt).getTime() : 0) - (a.createdAt ? new Date(a.createdAt).getTime() : 0)');
fs.writeFileSync('src/components/TopNavbar.tsx', topNavbar);

console.log('Fixed final lint issues');
