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

  // Make headings more premium
  content = content.replace(/text-2xl font-bold/g, 'text-2xl font-display font-bold tracking-tight');
  content = content.replace(/text-xl font-bold/g, 'text-xl font-display font-semibold tracking-tight');
  content = content.replace(/text-lg font-bold/g, 'text-lg font-display font-semibold tracking-tight');
  content = content.replace(/text-3xl font-bold/g, 'text-3xl font-display font-bold tracking-tight');
  content = content.replace(/font-semibold text-slate-900/g, 'font-semibold text-slate-900 tracking-tight');
  
  if (content !== original) {
    fs.writeFileSync(filePath, content);
    console.log('Fixed typography in', filePath);
  }
});
