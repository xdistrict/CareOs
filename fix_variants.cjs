const fs = require('fs');

const path = 'src/components/DashboardOverview.tsx';
let content = fs.readFileSync(path, 'utf8');

content = content.replace(/type: 'spring'/g, "type: 'spring' as const");
content = content.replace(/type: "spring"/g, 'type: "spring" as const');

fs.writeFileSync(path, content);
console.log('Fixed variants in DashboardOverview.tsx');
