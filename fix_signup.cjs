const fs = require('fs');
let authContent = fs.readFileSync('src/contexts/AuthContext.tsx', 'utf8');

authContent = authContent.replace(
  /    if \(error\) \{\n      logAction\('AUTH_SIGNUP_FAILURE', 'Session', \`Supabase rejected Sign Up: \$\{error\.message\}\`\);\n      throw error;\n    \}\n    logAction\('AUTH_SIGNUP_SUCCESS', 'Session', \`Supabase signed up user successfully: UID \$\{data\.user\?\.id\}\`\);\n  \};/,
  `    if (error) {
      logAction('AUTH_SIGNUP_FAILURE', 'Session', \`Supabase rejected Sign Up: \${error.message}\`);
      throw error;
    }
    logAction('AUTH_SIGNUP_SUCCESS', 'Session', \`Supabase signed up user successfully: UID \${data.user?.id}\`);
    
    // Manually force state update
    if (data.session) {
      try {
        const uProfile: UserProfile = {
          id: data.session.user.id,
          email: data.session.user.email || '',
          fullName,
          role,
          clinicId: null,
          avatarUrl: \`https://api.dicebear.com/7.x/adventurer/svg?seed=\${data.session.user.email}\`,
          phone: '',
          status: 'active',
          createdAt: data.session.user.created_at,
        };
        setUser(uProfile);
      } catch (e) {
        console.error("Manual user sync failed", e);
      }
    }
  };`
);

fs.writeFileSync('src/contexts/AuthContext.tsx', authContent);
