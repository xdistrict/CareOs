const fs = require('fs');
const path = require('path');

function walk(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    if (fs.statSync(dirPath).isDirectory()) {
      walk(dirPath, callback);
    } else if (dirPath.endsWith('.tsx') || dirPath.endsWith('.ts')) {
      callback(dirPath);
    }
  });
}

walk('./src', (filePath) => {
  let content = fs.readFileSync(filePath, 'utf8');
  let original = content;

  // Protect replace on simple variable
  content = content.replace(/([a-zA-Z0-9_]+)\.replace\(/g, "String($1 || '').replace(");
  // Protect trim on simple variable
  content = content.replace(/([a-zA-Z0-9_]+)\.trim\(/g, "String($1 || '').trim(");
  
  if (content !== original) {
    fs.writeFileSync(filePath, content);
    console.log('Fixed in', filePath);
  }
});
