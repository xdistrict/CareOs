const fs = require('fs');

let file = fs.readFileSync('src/App.tsx', 'utf8');

// I will add Framer Motion to App.tsx
if (!file.includes('framer-motion')) {
  file = file.replace(/import \{ \w.* \} from 'lucide-react';/, match => match + "\nimport { motion, AnimatePresence } from 'framer-motion';\n");
}

const renderActiveViewMatch = file.match(/const renderActiveView = \(\) => \{[\s\S]*?case 'overview':[\s\S]*?default:[\s\S]*?return <DashboardOverview \/>;[\s\S]*?\}[\s\S]*?\};/);

if (renderActiveViewMatch) {
  let newRender = renderActiveViewMatch[0].replace(
    /switch \(activeTab\) \{([\s\S]*?)\}/,
    `
    const View = () => {
      switch (activeTab) {
        $1
      }
    };
    return (
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="w-full h-full"
        >
          {View()}
        </motion.div>
      </AnimatePresence>
    );
    `
  );
  
  // Clean up the switch cases so they return the components instead of rendering them directly
  // Wait, if View() returns JSX, it's fine. 
  
  file = file.replace(renderActiveViewMatch[0], newRender);
  fs.writeFileSync('src/App.tsx', file);
  console.log("Updated App.tsx with motion");
}
