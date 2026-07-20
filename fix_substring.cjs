const fs = require('fs');
const file = 'src/components/PatientProfileView.tsx';
let content = fs.readFileSync(file, 'utf8');
content = content.replace(/state\.status\.substring/g, "(state.status || '').substring");
fs.writeFileSync(file, content);

const file2 = 'src/components/PracticeSetupWizard.tsx';
let content2 = fs.readFileSync(file2, 'utf8');
content2 = content2.replace(/day\.substring/g, "(day || '').substring");
fs.writeFileSync(file2, content2);

const file3 = 'src/lib/dbService.ts';
let content3 = fs.readFileSync(file3, 'utf8');
content3 = content3.replace(/userId\.substring/g, "(userId || '').substring");
content3 = content3.replace(/p\?\.id\.substring/g, "(p?.id || '').substring"); // For LaboratoryManagement.tsx
fs.writeFileSync(file3, content3);

const file4 = 'src/components/LaboratoryManagement.tsx';
let content4 = fs.readFileSync(file4, 'utf8');
content4 = content4.replace(/p\?\.id\.substring/g, "(p?.id || '').substring");
content4 = content4.replace(/p\.id\.substring/g, "(p?.id || '').substring");
fs.writeFileSync(file4, content4);

console.log("Fixed substring");
