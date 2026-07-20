const fs = require('fs');
let content = fs.readFileSync('src/lib/dbService.ts', 'utf8');

content = content.replace(/const initialHistory: PromptHistoryRecord\[\] = \[[^]*?\];/m, 'const initialHistory: PromptHistoryRecord[] = [];');

fs.writeFileSync('src/lib/dbService.ts', content, 'utf8');
