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

  // Replace generic padding to be more spacious on cards
  // find elements with premium-card and replace their padding
  content = content.replace(/className="([^"]*)premium-card([^"]*)p-4([^"]*)"/g, 'className="$1premium-card$2p-6$3"');
  content = content.replace(/className="([^"]*)premium-card([^"]*)p-5([^"]*)"/g, 'className="$1premium-card$2p-6$3"');
  
  // Also standard buttons padding
  content = content.replace(/px-3 py-1.5/g, 'px-4 py-2');
  content = content.replace(/px-4 py-2/g, 'px-5 py-2.5'); // upscale standard to slightly larger

  if (content !== original) {
    fs.writeFileSync(filePath, content);
    console.log('Fixed padding in', filePath);
  }
});
