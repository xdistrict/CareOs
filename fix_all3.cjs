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

  content = content.replace(/\(([^()]+) \|\| ''\)\.toLowerCase\(\)/g, "String($1 || '').toLowerCase()");
  content = content.replace(/([a-zA-Z0-9_]+)\.toLowerCase\(\)/g, "String($1 || '').toLowerCase()");
  // Let's not blindly replace variable.toLowerCase() as it might match `String(x || '').toLowerCase()`
  
  if (content !== original) {
    fs.writeFileSync(filePath, content);
    console.log('Fixed toLowerCase in', filePath);
  }
});
