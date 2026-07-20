const fs = require('fs');
let content = fs.readFileSync('src/components/TopNavbar.tsx', 'utf8');
content = content.replace(/(new Date\(b\.date \|\| 0\)\.getTime\(\))/g, '(b.date ? new Date(b.date).getTime() : 0)');
content = content.replace(/(new Date\(a\.date \|\| 0\)\.getTime\(\))/g, '(a.date ? new Date(a.date).getTime() : 0)');
fs.writeFileSync('src/components/TopNavbar.tsx', content);
console.log('Fixed top navbar');
