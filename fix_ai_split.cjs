const fs = require('fs');
const file = 'src/components/CareOSAI.tsx';
let content = fs.readFileSync(file, 'utf8');
content = content.replace(/draftPrescription\.medications\.split/g, "(draftPrescription.medications || '').split");
content = content.replace(/rawNotes\.split/g, "(rawNotes || '').split");
fs.writeFileSync(file, content);
console.log('Fixed AI split');
