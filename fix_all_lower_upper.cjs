const fs = require('fs');

function replaceFile(path, replacements) {
    if (!fs.existsSync(path)) return;
    let content = fs.readFileSync(path, 'utf8');
    for (let [regex, replacement] of replacements) {
        content = content.replace(regex, replacement);
    }
    fs.writeFileSync(path, content);
}

replaceFile('src/components/InventoryManagement.tsx', [
    [/item\.batchNumber\.toLowerCase\(\)/g, "(item.batchNumber || '').toLowerCase()"],
    [/it\.name\.toLowerCase\(\)/g, "(it.name || '').toLowerCase()"],
    [/it\.batchNumber\.toLowerCase\(\)/g, "(it.batchNumber || '').toLowerCase()"]
]);

replaceFile('src/components/GlobalSearch.tsx', [
    [/item\.searchText\.toLowerCase\(\)/g, "(item.searchText || '').toLowerCase()"],
    [/role\.toLowerCase\(\)/g, "(role || '').toLowerCase()"],
    [/inv\.status\.toUpperCase\(\)/g, "(inv.status || '').toUpperCase()"],
    [/rep\.priority\.toUpperCase\(\)/g, "(rep.priority || '').toUpperCase()"],
    [/rep\.status\.toUpperCase\(\)/g, "(rep.status || '').toUpperCase()"],
]);

replaceFile('src/components/DatabaseSchemaView.tsx', [
    [/schemaData\[k\]\.description\.toLowerCase\(\)/g, "(schemaData[k].description || '').toLowerCase()"]
]);

replaceFile('src/components/PatientProfileView.tsx', [
    [/a\.patientName\.toLowerCase\(\)/g, "(a.patientName || '').toLowerCase()"],
    [/p\.patientName\.toLowerCase\(\)/g, "(p.patientName || '').toLowerCase()"],
    [/l\.patientName\.toLowerCase\(\)/g, "(l.patientName || '').toLowerCase()"],
    [/c\.patientName\.toLowerCase\(\)/g, "(c.patientName || '').toLowerCase()"],
    [/i\.patientName\.toLowerCase\(\)/g, "(i.patientName || '').toLowerCase()"],
    [/patient\.name\.toLowerCase\(\)/g, "(patient.name || '').toLowerCase()"],
    [/item\.title\.toLowerCase\(\)/g, "(item.title || '').toLowerCase()"],
    [/item\.details\.toLowerCase\(\)/g, "(item.details || '').toLowerCase()"],
    [/apt\.status\.replace/g, "(apt.status || '').replace"],
    [/lab\.priority\.toUpperCase\(\)/g, "(lab.priority || '').toUpperCase()"],
    [/lab\.status\.toUpperCase\(\)/g, "(lab.status || '').toUpperCase()"],
    [/claim\.status\.toUpperCase\(\)/g, "(claim.status || '').toUpperCase()"],
    [/inv\.status\.toUpperCase\(\)/g, "(inv.status || '').toUpperCase()"],
]);

replaceFile('src/components/BillingManagement.tsx', [
    [/inv\.patientName\.toLowerCase\(\)/g, "(inv.patientName || '').toLowerCase()"],
    [/inv\.id\.toLowerCase\(\)/g, "(inv.id || '').toLowerCase()"],
    [/clm\.patientName\.toLowerCase\(\)/g, "(clm.patientName || '').toLowerCase()"],
    [/clm\.provider\.toLowerCase\(\)/g, "(clm.provider || '').toLowerCase()"],
    [/clm\.id\.toLowerCase\(\)/g, "(clm.id || '').toLowerCase()"],
    [/reportName\.toLowerCase\(\)/g, "(reportName || '').toLowerCase()"],
    [/format\.toLowerCase\(\)/g, "(format || '').toLowerCase()"]
]);

replaceFile('src/components/QuickActionModals.tsx', [
    [/patientName\.toLowerCase\(\)/g, "(patientName || '').toLowerCase()"]
]);

replaceFile('src/components/PracticeSetupWizard.tsx', [
    [/practiceName\.toLowerCase\(\)/g, "(practiceName || '').toLowerCase()"]
]);

replaceFile('src/components/CareOSAI.tsx', [
    [/p\.name\.toLowerCase\(\)/g, "(p.name || '').toLowerCase()"],
    [/p\.id\.toLowerCase\(\)/g, "(p.id || '').toLowerCase()"],
    [/d\.toLowerCase\(\)/g, "(d || '').toLowerCase()"],
    [/i\.status\.toUpperCase\(\)/g, "(i.status || '').toUpperCase()"],
    [/l\.status\.toUpperCase\(\)/g, "(l.status || '').toUpperCase()"],
    [/c\.status\.toUpperCase\(\)/g, "(c.status || '').toUpperCase()"],
    [/l\.priority\.toUpperCase\(\)/g, "(l.priority || '').toUpperCase()"],
    [/claims\[0\]\.status\.toUpperCase\(\)/g, "(claims[0].status || '').toUpperCase()"],
    [/appointments\[0\]\.status\.toUpperCase\(\)/g, "(appointments[0].status || '').toUpperCase()"],
    [/v\.language\.toUpperCase\(\)/g, "(v.language || '').toUpperCase()"]
]);

replaceFile('src/components/LaboratoryManagement.tsx', [
    [/rep\.patientName\.toLowerCase\(\)/g, "(rep.patientName || '').toLowerCase()"],
    [/rep\.testName\.toLowerCase\(\)/g, "(rep.testName || '').toLowerCase()"],
    [/rep\.testCode\.toLowerCase\(\)/g, "(rep.testCode || '').toLowerCase()"],
    [/rep\.category\.toLowerCase\(\)/g, "(rep.category || '').toLowerCase()"],
    [/rep\.doctorName\.toLowerCase\(\)/g, "(rep.doctorName || '').toLowerCase()"],
    [/c\.name\.toLowerCase\(\)/g, "(c.name || '').toLowerCase()"],
    [/c\.code\.toLowerCase\(\)/g, "(c.code || '').toLowerCase()"],
    [/c\.category\.toLowerCase\(\)/g, "(c.category || '').toLowerCase()"]
]);

console.log("Done");
