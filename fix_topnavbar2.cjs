const fs = require('fs');

const path = 'src/components/TopNavbar.tsx';
let content = fs.readFileSync(path, 'utf8');

content = content.replace(/b\.createdAt - a\.createdAt/g, "new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()");
fs.writeFileSync(path, content);
console.log('Fixed TopNavbar.tsx 2');
