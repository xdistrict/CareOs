const fs = require('fs');
let file = fs.readFileSync('src/supabase/client.ts', 'utf8');
file = file.replace(/if \(!url \|\| !key\) \{[\s\S]*?\}/, "if (!url || !key) {\n    console.warn('Missing Supabase credentials. Local mock data will be used.');\n    return null;\n  }");
fs.writeFileSync('src/supabase/client.ts', file);
