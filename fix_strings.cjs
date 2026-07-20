const fs = require('fs');

const dashboardPath = 'src/components/DashboardOverview.tsx';
let dashboard = fs.readFileSync(dashboardPath, 'utf8');
dashboard = dashboard.replace(/user\?\.fullName\.split\(' '\)\[0\]/g, "(user?.fullName || '').split(' ')[0]");
fs.writeFileSync(dashboardPath, dashboard);

const sidebarPath = 'src/components/Sidebar.tsx';
let sidebar = fs.readFileSync(sidebarPath, 'utf8');
sidebar = sidebar.replace(/user\.fullName\.charAt\(0\)/g, "(user?.fullName || user?.email || 'U').charAt(0)");
sidebar = sidebar.replace(/user\.fullName/g, "(user?.fullName || 'User')");
fs.writeFileSync(sidebarPath, sidebar);

const topNavPath = 'src/components/TopNavbar.tsx';
let topNav = fs.readFileSync(topNavPath, 'utf8');
topNav = topNav.replace(/tab\.charAt\(0\)\.toUpperCase\(\) \+ tab\.slice\(1\)/g, "(tab || '').charAt(0).toUpperCase() + (tab || '').slice(1)");
fs.writeFileSync(topNavPath, topNav);

console.log('Fixed');
