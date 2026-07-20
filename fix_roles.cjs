const fs = require('fs');

const sidebarPath = 'src/components/Sidebar.tsx';
let sidebar = fs.readFileSync(sidebarPath, 'utf8');
sidebar = sidebar.replace(/'Nurse'/g, "'Assistant'");
fs.writeFileSync(sidebarPath, sidebar);

console.log('Fixed sidebar roles');
