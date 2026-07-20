const fs = require('fs');
let content = fs.readFileSync('src/lib/dbService.ts', 'utf8');

// Use regex to replace const INITIAL_X: Type[] = [ ... ]; with empty arrays.
const replaceRegex = /(const INITIAL_[A-Z_]+:\s*[a-zA-Z<>\[\]]+\s*=\s*\[)[\s\S]*?(^];)/gm;

content = content.replace(replaceRegex, '$1\n$2');

fs.writeFileSync('src/lib/dbService.ts', content, 'utf8');
console.log('Cleared initial mock data.');
