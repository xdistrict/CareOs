const fs = require('fs');
const path = 'src/components/Sidebar.tsx';
let content = fs.readFileSync(path, 'utf8');

content = content.replace(/\{String\(user\?\.fullName \|\| user\?\.email \|\| 'U'\)\.charAt\(0\)\}/g, '{`${user?.fullName ?? user?.email ?? "U"}`.trim().charAt(0).toUpperCase()}');

fs.writeFileSync(path, content);
console.log('Fixed Sidebar.tsx initials');
