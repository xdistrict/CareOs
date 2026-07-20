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

  content = content.replace(/<table className="[^"]*w-full[^"]*"/g, '<table className="modern-table"');
  content = content.replace(/<table className='w-full[^']*'/g, "<table className='modern-table'");
  
  // Clean up th and td styling since modern-table handles it
  content = content.replace(/<th className="[^"]*"/g, '<th');
  content = content.replace(/<thead className="[^"]*"/g, '<thead');
  content = content.replace(/<tr className="[^"]*bg-slate-50\/50[^"]*"/g, '<tr');
  content = content.replace(/<tbody className="[^"]*divide-y[^"]*"/g, '<tbody');
  
  if (content !== original) {
    fs.writeFileSync(filePath, content);
    console.log('Fixed table in', filePath);
  }
});
