const fs = require('fs');
let appContent = fs.readFileSync('src/App.tsx', 'utf8');

appContent = appContent.replace(
/  \/\/ Redirect Admin user to superadmin tab on initial mount\n  useEffect\(\(\) => \{\n    if \(user && user\.role === 'Admin'\) \{\n      setActiveTab\('superadmin'\);\n    \}\n  \}, \[user\]\);/,
`  // Robust Navigation Guard: syncs activeTab & URL based on auth state
  useEffect(() => {
    if (user) {
      if (user.role === 'Admin' && activeTab === 'overview') {
        setActiveTab('superadmin');
        window.history.replaceState({}, '', '/superadmin');
      } else {
        const route = activeTab === 'overview' ? 'dashboard' : activeTab;
        window.history.replaceState({}, '', \`/\${route}\`);
      }
    } else {
      window.history.replaceState({}, '', '/login');
    }
  }, [user, activeTab]);`
);

fs.writeFileSync('src/App.tsx', appContent);
