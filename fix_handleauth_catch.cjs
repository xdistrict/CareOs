const fs = require('fs');
let content = fs.readFileSync('src/contexts/AuthContext.tsx', 'utf8');

content = content.replace(
/              try \{\n                const \{ data: profile \} = await supabase\n                  \.from\('profiles'\)\n                  \.select\('\*'\)\n                  \.eq\('id', session\.user\.id\)\n                  \.maybeSingle\(\);\n                if \(profile\) \{\n                  dbRole = profile\.role;\n                  fullName = profile\.full_name;\n                  clinicId = profile\.clinic_id;\n                  avatarUrl = profile\.avatar_url;\n                  phone = profile\.phone \|\| '';\n                \}\n              \} catch \(profileErr\) \{\n                console\.error\('Failed to load live profile from profiles table:', profileErr\);\n              \}\n              \/\/ Map Supabase User to UserProfile\n              const uProfile: UserProfile = \{\n                id: session\.user\.id,\n                email: session\.user\.email \|\| '',\n                fullName,\n                role: mapDbRoleToFrontend\(dbRole\),\n                clinicId,\n                avatarUrl: avatarUrl \|\| \`https:\/\/api\.dicebear\.com\/7\.x\/adventurer\/svg\?seed=\$\{session\.user\.email\}\`,\n                phone,\n                status: 'active',\n                createdAt: session\.user\.created_at,\n              \};\n              console\.log\('SETTING USER PROFILE', uProfile\); setUser\(uProfile\);/,
`              try {
                const { data: profile } = await supabase
                  .from('profiles')
                  .select('*')
                  .eq('id', session.user.id)
                  .maybeSingle();
                if (profile) {
                  dbRole = profile.role;
                  fullName = profile.full_name;
                  clinicId = profile.clinic_id;
                  avatarUrl = profile.avatar_url;
                  phone = profile.phone || '';
                }
              } catch (profileErr) {
                console.error('Failed to load live profile from profiles table:', profileErr);
              }
              // Map Supabase User to UserProfile
              const uProfile: UserProfile = {
                id: session.user.id,
                email: session.user.email || '',
                fullName,
                role: mapDbRoleToFrontend(dbRole),
                clinicId,
                avatarUrl: avatarUrl || \`https://api.dicebear.com/7.x/adventurer/svg?seed=\${session.user.email}\`,
                phone,
                status: 'active',
                createdAt: session.user.created_at,
              };
              console.log('SETTING USER PROFILE', uProfile); setUser(uProfile);`
);

fs.writeFileSync('src/contexts/AuthContext.tsx', content);
