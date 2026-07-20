const fs = require('fs');

let pm = fs.readFileSync('src/components/PatientsManagement.tsx', 'utf8');
pm = pm.replace(/return saved \? JSON.parse\(saved\) : \['John Fitzgerald', 'Bruce Wayne'\];/g, "return saved ? JSON.parse(saved) : [];");
fs.writeFileSync('src/components/PatientsManagement.tsx', pm, 'utf8');

let bm = fs.readFileSync('src/components/BillingManagement.tsx', 'utf8');
bm = bm.replace(/const initialPayments = \[[^]*?\];/m, "const initialPayments: any[] = [];");
fs.writeFileSync('src/components/BillingManagement.tsx', bm, 'utf8');

