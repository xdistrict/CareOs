const fs = require('fs');
const path = 'src/components/DashboardOverview.tsx';
let content = fs.readFileSync(path, 'utf8');

content = content.replace(/type: "spring" as const/g, 'type: "spring" as any');
content = content.replace(/type: 'spring' as const/g, "type: 'spring' as any");

fs.writeFileSync(path, content);
console.log('Fixed variants in DashboardOverview.tsx again');
