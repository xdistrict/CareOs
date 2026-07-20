const fs = require('fs');
const path = require('path');

const dir = 'src/components';
const files = fs.readdirSync(dir);

files.forEach(file => {
  if (file.endsWith('.tsx') && file !== 'AuthView.tsx' && file !== 'DashboardOverview.tsx' && file !== 'Sidebar.tsx' && file !== 'TopNavbar.tsx') {
    let content = fs.readFileSync(path.join(dir, file), 'utf8');
    let newContent = content.replace(/bg-white\s+dark:bg-slate-900(?:\/60)?\s+border\s+border-slate-200(?:\/60)?\s+dark:border-slate-800(?:\/60)?(?:\s+p-\d+)?\s+rounded-(?:lg|xl|2xl)\s+shadow-(?:sm|md)\s+backdrop-blur-sm(?:\s+transition-all)?/g, 'premium-card');
    
    // Some might have rounded-xl or shadow-sm without backdrop blur
    newContent = newContent.replace(/bg-white\s+dark:bg-slate-[89]00(?:\/\d+)?\s+border\s+border-slate-200(?:\/\d+)?\s+dark:border-slate-[78]00(?:\/\d+)?\s+rounded-(?:lg|xl)\s+shadow-(?:sm|md)/g, 'premium-card');
    
    if (content !== newContent) {
      fs.writeFileSync(path.join(dir, file), newContent);
      console.log('Updated', file);
    }
  }
});
