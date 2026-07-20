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

walk('./src/components', (filePath) => {
  let content = fs.readFileSync(filePath, 'utf8');
  let original = content;

  // Replace colors
  content = content.replace(/emerald-/g, 'success-');
  content = content.replace(/amber-/g, 'warning-');
  content = content.replace(/rose-/g, 'danger-');
  content = content.replace(/red-/g, 'danger-');
  content = content.replace(/blue-/g, 'accent-');
  content = content.replace(/indigo-/g, 'brand-');
  
  // also some badge classes maybe, but they should be covered

  if (content !== original) {
    fs.writeFileSync(filePath, content);
    console.log('Fixed colors in', filePath);
  }
});
