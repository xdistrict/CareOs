const fs = require('fs');
const path = require('path');

const dir = 'src/components';
const files = fs.readdirSync(dir);

files.forEach(file => {
  if (file.endsWith('.tsx') && file !== 'AuthView.tsx' && file !== 'DashboardOverview.tsx' && file !== 'Sidebar.tsx' && file !== 'TopNavbar.tsx') {
    let content = fs.readFileSync(path.join(dir, file), 'utf8');
    
    // Attempting a safe heuristic to catch heavily-classed inputs and selects
    // We look for w-full px-.* border .* outline-none
    let newContent = content.replace(/className="w-full\s+px-[34]\s+py-[23](?:\.5)?\s+bg-slate-50\s+dark:bg-slate-[89]5?0\s+border\s+border-slate-200(?:\/\d+)?\s+dark:border-slate-[78]00(?:\/\d+)?\s+rounded-(?:lg|xl)\s+(?:focus:ring-[^\s]+\s+)?(?:focus:border-[^\s]+\s+)?(?:outline-none\s+)?(?:text-slate-[^\s]+\s+dark:text-[^\s]+\s+)?(?:text-sm\s+)?"/g, 'className="premium-input"');
    
    if (content !== newContent) {
      fs.writeFileSync(path.join(dir, file), newContent);
      console.log('Updated inputs in', file);
    }
  }
});
