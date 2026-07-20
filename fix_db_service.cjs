const fs = require('fs');
const file = 'src/lib/dbService.ts';
let content = fs.readFileSync(file, 'utf8');

content = content.replace(/row\.status\?\.charAt\(0\)\.toUpperCase\(\) \+ row\.status\?\.slice\(1\)/g, "(row.status ? row.status.charAt(0).toUpperCase() + row.status.slice(1) : '')");

fs.writeFileSync(file, content);
console.log('Fixed dbService');
