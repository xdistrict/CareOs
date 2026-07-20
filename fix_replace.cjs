const fs = require('fs');

const path1 = 'src/components/GlobalSearch.tsx';
let content1 = fs.readFileSync(path1, 'utf8');
content1 = content1.replace(/a\.status\.replace/g, "(a.status || '').replace");
fs.writeFileSync(path1, content1);

const path2 = 'src/components/PatientProfileView.tsx';
let content2 = fs.readFileSync(path2, 'utf8');
content2 = content2.replace(/log\.action\.replace/g, "(log.action || '').replace");
content2 = content2.replace(/patient\.name\.replace/g, "(patient.name || '').replace");
fs.writeFileSync(path2, content2);

console.log("Fixed replace");
