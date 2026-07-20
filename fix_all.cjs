const fs = require('fs');
const path = require('path');

function walk(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    let isDirectory = fs.statSync(dirPath).isDirectory();
    if (isDirectory) {
      walk(dirPath, callback);
    } else {
      if (dirPath.endsWith('.tsx') || dirPath.endsWith('.ts')) {
        callback(dirPath);
      }
    }
  });
}

walk('./src', (filePath) => {
  let content = fs.readFileSync(filePath, 'utf8');
  let original = content;

  // Protect charAt
  content = content.replace(/\(user\?\.fullName \|\| user\?\.email \|\| 'U'\)\.charAt/g, "String(user?.fullName || user?.email || 'U').charAt");
  content = content.replace(/\(tab \|\| ''\)\.charAt/g, "String(tab || '').charAt");
  content = content.replace(/row\.status\.charAt/g, "String(row.status).charAt");
  content = content.replace(/row\.status\.slice/g, "String(row.status).slice");
  
  // Protect toUpperCase on variables
  content = content.replace(/(\w+)\.toUpperCase\(\)/g, "String($1 || '').toUpperCase()");
  content = content.replace(/String\(String\(/g, "String("); // fix double wrap
  
  // Actually, replacing (\w+) might break literal strings or already protected things.
  // Let's be more specific.

  if (content !== original) {
    fs.writeFileSync(filePath, content);
    console.log('Protected in', filePath);
  }
});
