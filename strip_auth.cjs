const fs = require('fs');
let content = fs.readFileSync('src/contexts/AuthContext.tsx', 'utf8');

content = content.replace(/const DEMO_CLINICS: Clinic\[\] = \[[^]*?\];/m, 'const DEMO_CLINICS: Clinic[] = [];');
content = content.replace(/const DEMO_USERS: \{ \[key in UserRole\]: UserProfile \} = \{[^]*?^\};/gm, 'const DEMO_USERS: any = {};');

fs.writeFileSync('src/contexts/AuthContext.tsx', content, 'utf8');
