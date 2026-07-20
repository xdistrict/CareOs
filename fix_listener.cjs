const fs = require('fs');
let authContent = fs.readFileSync('src/contexts/AuthContext.tsx', 'utf8');

authContent = authContent.replace(
  /const { data } = supabase\.auth\.onAuthStateChange\(async \(event: string, session: any\) => {/,
  `// Also check getSession on mount
          supabase.auth.getSession().then(({ data: { session } }) => {
            if (session) {
              handleAuthChange('INITIAL_SESSION', session);
            }
          });

          const handleAuthChange = async (event: string, session: any) => {`
);

authContent = authContent.replace(
  /subscription = data\.subscription;/g,
  `};
          const { data } = supabase.auth.onAuthStateChange(handleAuthChange);
          subscription = data.subscription;`
);

fs.writeFileSync('src/contexts/AuthContext.tsx', authContent);
