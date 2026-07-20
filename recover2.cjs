const fs = require('fs');
const files = fs.readdirSync('dist/assets').filter(f => f.endsWith('.js'));
for (const file of files) {
  const content = fs.readFileSync('dist/assets/' + file, 'utf8');
  // Look for the variable assignment in minified code.
  // It probably looks like: const DEFAULT_DIAGNOSTIC_CATALOG=[{id:"dt-hem-1" ... }]
  // or var M=[{id:"dt-hem-1" ... }]
  // We can just extract the array by finding [{id:"dt-hem-1" and matching until the array closes.
  let startIndex = content.indexOf('[{id:"dt-hem-1"');
  if (startIndex !== -1) {
    let bracketCount = 0;
    let endIndex = startIndex;
    for (let i = startIndex; i < content.length; i++) {
      if (content[i] === '[') bracketCount++;
      if (content[i] === ']') bracketCount--;
      if (bracketCount === 0) {
        endIndex = i;
        break;
      }
    }
    const arrStr = content.substring(startIndex, endIndex + 1);
    fs.writeFileSync('recovered_catalog.txt', arrStr);
    console.log("Recovered full array.");
    break;
  }
}
