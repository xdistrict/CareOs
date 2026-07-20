const fs = require('fs');
let file = fs.readFileSync('src/components/LaboratoryManagement.tsx', 'utf8');

const importRegex = /import \{\s*FlaskConical,[\s\S]*?\} from 'lucide-react';/;
const match = file.match(importRegex);
if (match) {
  let imports = match[0];
  const newIcons = ['Star', 'ChevronDown', 'ChevronUp', 'Zap', 'TrendingUp'];
  for (const icon of newIcons) {
    if (!imports.includes(icon)) {
      imports = imports.replace('} from', `, ${icon} } from`);
    }
  }
  file = file.replace(importRegex, imports);
  fs.writeFileSync('src/components/LaboratoryManagement.tsx', file);
  console.log("Updated imports");
}
