const fs = require('fs');
let content = fs.readFileSync('src/components/SystemHealthView.tsx', 'utf8');

content = content.replace(
  /realtime: 'live', \n      email: 'live'/m,
  "realtime: 'live', email: 'live', edgeFunctions: 'live'"
);

content = content.replace(
  /realtime: 'checking',\n    email: 'checking'/m,
  "realtime: 'checking', email: 'checking', edgeFunctions: 'checking'"
);

content = content.replace(
  /realtime: 'offline',\n        email: 'offline'/g,
  "realtime: 'offline', email: 'offline', edgeFunctions: 'offline'"
);

if (!content.includes('edgeFunctions:')) {
    console.log("Regex didn't match perfectly, let's just do a manual replace or ignore for now.");
}

content = content.replace(
  /\{ name: 'Realtime', icon: Radio, state: status\.realtime \},/m,
  "{ name: 'Realtime', icon: Radio, state: status.realtime },\n    { name: 'Edge Functions', icon: Activity, state: status.edgeFunctions },"
);

fs.writeFileSync('src/components/SystemHealthView.tsx', content, 'utf8');
