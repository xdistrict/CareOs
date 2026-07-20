const fs = require('fs');
let authContent = fs.readFileSync('src/contexts/AuthContext.tsx', 'utf8');

authContent = authContent.replace(
  /            \} else if \(event === 'SIGNED_OUT'\) \{\n              setUser\(null\);\n              setActiveClinic\(null\);\n            \}\n          \}\);\n          \};\n          const \{ data \} = supabase\.auth\.onAuthStateChange\(handleAuthChange\);\n          subscription = data\.subscription;/m,
  `            } else if (event === 'SIGNED_OUT') {
              setUser(null);
              setActiveClinic(null);
            }
          };
          const { data } = supabase.auth.onAuthStateChange(handleAuthChange);
          subscription = data.subscription;`
);

fs.writeFileSync('src/contexts/AuthContext.tsx', authContent);
