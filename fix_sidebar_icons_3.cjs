const fs = require('fs');
let file = fs.readFileSync('src/components/Sidebar.tsx', 'utf8');

file = file.replace(
  /import \{([^}]+)\} from 'lucide-react';/,
  function(match, p1) {
    if (!p1.includes('Users')) {
      return "import {" + p1 + ", Users} from 'lucide-react';";
    }
    return match;
  }
);

fs.writeFileSync('src/components/Sidebar.tsx', file);
