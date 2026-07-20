const fs = require('fs');
let content = fs.readFileSync('src/components/AuthView.tsx', 'utf8');

content = content.replace(
  /\{\/\* Preset Evaluation grid \(STRICTLY REQUIRED FOR REVIEWERS & TRIALS\) \*\/\}[\s\S]*?(?=\{\/\* Consent note \*\/})/m,
  ''
);

fs.writeFileSync('src/components/AuthView.tsx', content, 'utf8');
