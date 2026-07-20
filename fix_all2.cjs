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

  // Protect anything.toUpperCase()
  // This is tricky without a proper AST parser, but let's try some common ones.
  // We already replaced some with String(x || '').toUpperCase() in fix_all.cjs.
  
  // Let's replace any instance of `(variable || '').toUpperCase()` with `String(variable || '').toUpperCase()` just to be super safe.
  content = content.replace(/\(([^()]+) \|\| ''\)\.toUpperCase\(\)/g, "String($1 || '').toUpperCase()");
  
  if (content !== original) {
    fs.writeFileSync(filePath, content);
    console.log('Fixed toUpperCase in', filePath);
  }
});
