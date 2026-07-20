const fs = require('fs');
let content = fs.readFileSync('src/components/DashboardOverview.tsx', 'utf8');

// Replace todo tasks
content = content.replace(
  /const \[todoTasks, setTodoTasks\] = useState\(\[\s*\{[^]*?\}\s*\]\);/m,
  "const [todoTasks, setTodoTasks] = useState<any[]>([]);"
);

// Replace notes
content = content.replace(
  /return saved \? JSON.parse\(saved\) : \[[^]*?\];/m,
  "return saved ? JSON.parse(saved) : [];"
);

fs.writeFileSync('src/components/DashboardOverview.tsx', content, 'utf8');
