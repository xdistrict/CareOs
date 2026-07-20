const fs = require('fs');
let authContent = fs.readFileSync('src/contexts/AuthContext.tsx', 'utf8');

authContent = authContent.replace(
  /    if \(error\) \{\n      logAction\('AUTH_FAILURE', 'Session', \`Supabase authenticaton rejected credentials: \$\{error\.message\}\`\);\n      throw error;\n    \}\n    logAction\('AUTH_SUCCESS', 'Session', \`Supabase session established for user UID: \$\{data\.user\?\.id\}\`\);\n  \};/,
  `    if (error) {
      logAction('AUTH_FAILURE', 'Session', \`Supabase authenticaton rejected credentials: \${error.message}\`);
      throw error;
    }
    logAction('AUTH_SUCCESS', 'Session', \`Supabase session established for user UID: \${data.user?.id}\`);
    
    // Manually force state update to fix race conditions with onAuthStateChange
    if (data.session) {
      try {
        let dbRole = data.session.user.user_metadata?.role || 'practice_owner';
        let fullName = data.session.user.user_metadata?.fullName || 'Practitioner';
        let clinicId = data.session.user.user_metadata?.clinicId || null;
        let avatarUrl = data.session.user.user_metadata?.avatarUrl || '';
        let phone = data.session.user.phone || '';
        
        const { data: profile } = await supabase.from('profiles').select('*').eq('id', data.session.user.id).single();
        if (profile) {
          dbRole = profile.role;
          fullName = profile.full_name;
          clinicId = profile.clinic_id;
          avatarUrl = profile.avatar_url;
          phone = profile.phone || '';
        }
        
        const uProfile: UserProfile = {
          id: data.session.user.id,
          email: data.session.user.email || '',
          fullName,
          role: mapDbRoleToFrontend(dbRole),
          clinicId,
          avatarUrl: avatarUrl || \`https://api.dicebear.com/7.x/adventurer/svg?seed=\${data.session.user.email}\`,
          phone,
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
