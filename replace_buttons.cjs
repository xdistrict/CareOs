const fs = require('fs');
const path = require('path');

const dir = 'src/components';
const files = fs.readdirSync(dir);

files.forEach(file => {
  if (file.endsWith('.tsx') && file !== 'AuthView.tsx' && file !== 'DashboardOverview.tsx' && file !== 'Sidebar.tsx' && file !== 'TopNavbar.tsx') {
    let content = fs.readFileSync(path.join(dir, file), 'utf8');
    
    // Replace typical primary buttons
    let newContent = content.replace(/className="[^"]*bg-brand-600\s+hover:bg-brand-700\s+text-white\s+rounded-(?:lg|xl)[^"]*"/g, 'className="premium-button btn-primary"');
    newContent = newContent.replace(/className="[^"]*bg-slate-900\s+dark:bg-white\s+text-white\s+dark:text-slate-900\s+hover:bg-slate-800\s+dark:hover:bg-slate-100\s+rounded-(?:lg|xl)[^"]*"/g, 'className="premium-button btn-primary"');
    
    if (content !== newContent) {
      fs.writeFileSync(path.join(dir, file), newContent);
      console.log('Updated buttons in', file);
    }
  }
});
