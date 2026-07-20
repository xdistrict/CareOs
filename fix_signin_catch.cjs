const fs = require('fs');
let content = fs.readFileSync('src/contexts/AuthContext.tsx', 'utf8');

content = content.replace(
/      try \{\n        let dbRole = data\.session\.user\.user_metadata\?\.role \|\| 'practice_owner';\n        let fullName = data\.session\.user\.user_metadata\?\.fullName \|\| 'Practitioner';\n        let clinicId = data\.session\.user\.user_metadata\?\.clinicId \|\| null;\n        let avatarUrl = data\.session\.user\.user_metadata\?\.avatarUrl \|\| '';\n        let phone = data\.session\.user\.phone \|\| '';\n        \n        const \{ data: profile \} = await supabase\.from\('profiles'\)\.select\('\*'\)\.eq\('id', data\.session\.user\.id\)\.maybeSingle\(\);\n        if \(profile\) \{\n          dbRole = profile\.role;\n          fullName = profile\.full_name;\n          clinicId = profile\.clinic_id;\n          avatarUrl = profile\.avatar_url;\n          phone = profile\.phone \|\| '';\n        \}\n        \n        const uProfile: UserProfile = \{\n          id: data\.session\.user\.id,\n          email: data\.session\.user\.email \|\| '',\n          fullName,\n          role: mapDbRoleToFrontend\(dbRole\),\n          clinicId,\n          avatarUrl: avatarUrl \|\| \`https:\/\/api\.dicebear\.com\/7\.x\/adventurer\/svg\?seed=\$\{data\.session\.user\.email\}\`,\n          phone,\n          status: 'active',\n          createdAt: data\.session\.user\.created_at,\n        \};\n        setUser\(uProfile\);\n      \} catch \(e\) \{\n        console\.error\("Manual user sync failed", e\);\n      \}/,
`      let dbRole = data.session.user.user_metadata?.role || 'practice_owner';
      let fullName = data.session.user.user_metadata?.fullName || 'Practitioner';
      let clinicId = data.session.user.user_metadata?.clinicId || null;
      let avatarUrl = data.session.user.user_metadata?.avatarUrl || '';
      let phone = data.session.user.phone || '';
      
      try {
        const { data: profile } = await supabase.from('profiles').select('*').eq('id', data.session.user.id).maybeSingle();
        if (profile) {
          dbRole = profile.role;
          fullName = profile.full_name;
          clinicId = profile.clinic_id;
          avatarUrl = profile.avatar_url;
          phone = profile.phone || '';
        }
      } catch (e) {
        console.error("Profile fetch failed, using session metadata", e);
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
      setUser(uProfile);`
);

fs.writeFileSync('src/contexts/AuthContext.tsx', content);
