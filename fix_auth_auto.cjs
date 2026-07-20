const fs = require('fs');
let content = fs.readFileSync('src/components/AuthView.tsx', 'utf8');

content = content.replace(
  /  \/\/ Auto sign in helper for review presets[\s\S]*?  \}, 600\);\n  \};\n/m,
  ''
);

fs.writeFileSync('src/components/AuthView.tsx', content, 'utf8');
