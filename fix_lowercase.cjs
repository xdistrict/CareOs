const fs = require('fs');

const patientsPath = 'src/components/PatientsManagement.tsx';
let patients = fs.readFileSync(patientsPath, 'utf8');
patients = patients.replace(/patient\.email\.toLowerCase\(\)/g, "(patient.email || '').toLowerCase()");
patients = patients.replace(/patient\.regNo\.toLowerCase\(\)/g, "(patient.regNo || '').toLowerCase()");
patients = patients.replace(/patient\.name\.toLowerCase\(\)/g, "(patient.name || '').toLowerCase()");
fs.writeFileSync(patientsPath, patients);

const superAdminPath = 'src/components/SuperAdminConsole.tsx';
let superAdmin = fs.readFileSync(superAdminPath, 'utf8');
superAdmin = superAdmin.replace(/u\.fullName\.toLowerCase\(\)/g, "(u.fullName || '').toLowerCase()");
superAdmin = superAdmin.replace(/u\.email\.toLowerCase\(\)/g, "(u.email || '').toLowerCase()");
superAdmin = superAdmin.replace(/p\.name\.toLowerCase\(\)/g, "(p.name || '').toLowerCase()");
superAdmin = superAdmin.replace(/p\.ownerName\.toLowerCase\(\)/g, "(p.ownerName || '').toLowerCase()");
fs.writeFileSync(superAdminPath, superAdmin);

const auditLogsPath = 'src/components/AuditLogsView.tsx';
let auditLogs = fs.readFileSync(auditLogsPath, 'utf8');
auditLogs = auditLogs.replace(/log\.userName\.toLowerCase\(\)/g, "(log.userName || '').toLowerCase()");
auditLogs = auditLogs.replace(/log\.details\.toLowerCase\(\)/g, "(log.details || '').toLowerCase()");
auditLogs = auditLogs.replace(/log\.userRole\.toLowerCase\(\)/g, "(log.userRole || '').toLowerCase()");
auditLogs = auditLogs.replace(/log\.action\.toLowerCase\(\)/g, "(log.action || '').toLowerCase()");
fs.writeFileSync(auditLogsPath, auditLogs);

console.log('Fixed lowercase');
