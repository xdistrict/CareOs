const fs = require('fs');

const path = 'src/contexts/AuthContext.tsx';
let content = fs.readFileSync(path, 'utf8');
content = content.replace(/url\.trim\(\)/g, "(url || '').trim()");
content = content.replace(/anonKey\.trim\(\)/g, "(anonKey || '').trim()");
fs.writeFileSync(path, content);
console.log("Fixed trim");
