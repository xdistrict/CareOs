const fs = require('fs');
const files = fs.readdirSync('dist/assets').filter(f => f.endsWith('.js'));
for (const file of files) {
  const content = fs.readFileSync('dist/assets/' + file, 'utf8');
  const match = content.match(/\[\{id:"dt-hem-1"[\s\S]*?\}\]/);
  if (match) {
    fs.writeFileSync('recovered_catalog.txt', match[0]);
    console.log("Recovered to recovered_catalog.txt");
    break;
  }
}
