const fs = require('fs');
let file = fs.readFileSync('src/components/Sidebar.tsx', 'utf8');

file = file.replace(/import { Users,/g, 'import {');
file = file.replace(
  /import \{/g,
  function(match, offset, string) {
    if (string.substring(offset).includes('LucideIcon')) {
      return 'import { Users,';
    }
    return match;
  }
);

fs.writeFileSync('src/components/Sidebar.tsx', file);
