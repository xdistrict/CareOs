const fs = require('fs');
let file = fs.readFileSync('src/components/Sidebar.tsx', 'utf8');

if (!file.includes('Users,')) {
  file = file.replace(/import {/, 'import { Users,');
}

fs.writeFileSync('src/components/Sidebar.tsx', file);
