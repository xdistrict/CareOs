const fs = require('fs');
let file = fs.readFileSync('src/lib/dbService.ts', 'utf8');

file = file.replace(/console\.error\(/g, "console.warn(");

fs.writeFileSync('src/lib/dbService.ts', file);
console.log("Replaced remaining console.errors");
