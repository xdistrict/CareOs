const fs = require('fs');

const file = 'src/contexts/AuthContext.tsx';
let content = fs.readFileSync(file, 'utf8');

// Replace mock checks
content = content.replace(/const meta = import\.meta as any;[\s\S]*?const isProd = meta && meta\.env && meta\.env\.PROD;/g, "const isProd = import.meta.env.PROD;");

// Update other places that might have it
fs.writeFileSync(file, content);
