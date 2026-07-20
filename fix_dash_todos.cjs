const fs = require('fs');
let content = fs.readFileSync('src/components/DashboardOverview.tsx', 'utf8');

content = content.replace(
  /const \[todoTasks, setTodoTasks\] = useState\(\[\s*\{ id: 1, text: 'Sanitize[\s\S]*?\}\,\s*\]\);/m,
  "const [todoTasks, setTodoTasks] = useState<any[]>([]);"
);

fs.writeFileSync('src/components/DashboardOverview.tsx', content, 'utf8');
