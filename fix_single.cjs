const fs = require('fs');
let content = fs.readFileSync('src/contexts/AuthContext.tsx', 'utf8');
content = content.replace(/\.single\(\)/g, '.maybeSingle()');
fs.writeFileSync('src/contexts/AuthContext.tsx', content);
