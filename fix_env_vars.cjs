const fs = require('fs');
let authContent = fs.readFileSync('src/contexts/AuthContext.tsx', 'utf8');

authContent = authContent.replace(
  /const envUrl = \(meta && meta\.env \? \(meta\.env\.VITE_SUPABASE_URL \|\| meta\.env\.NEXT_PUBLIC_SUPABASE_URL\) : ''\) \|\| '';/g,
  "const envUrl = import.meta.env.VITE_SUPABASE_URL || '';"
);
authContent = authContent.replace(
  /const envKey = \(meta && meta\.env \? \(meta\.env\.VITE_SUPABASE_ANON_KEY \|\| meta\.env\.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY \|\| meta\.env\.NEXT_PUBLIC_SUPABASE_ANON_KEY\) : ''\) \|\| '';/g,
  "const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';"
);

fs.writeFileSync('src/contexts/AuthContext.tsx', authContent);
