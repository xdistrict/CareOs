const fs = require('fs');
let file = fs.readFileSync('src/supabase/client.ts', 'utf8');
file = file.replace(/console\.error\(/g, "console.warn(");
fs.writeFileSync('src/supabase/client.ts', file);
console.log("Fixed client.ts");
