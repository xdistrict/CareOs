const fs = require('fs');

function replaceFile(path, replacements) {
    if (!fs.existsSync(path)) return;
    let content = fs.readFileSync(path, 'utf8');
    for (let [regex, replacement] of replacements) {
        content = content.replace(regex, replacement);
    }
    fs.writeFileSync(path, content);
}

replaceFile('src/components/ConfigurationError.tsx', [
    [/issueType\.toUpperCase\(\)/g, "(issueType || '').toUpperCase()"]
]);
replaceFile('src/components/SystemHealthView.tsx', [
    [/metric\.state\.toUpperCase\(\)/g, "(metric.state || '').toUpperCase()"]
]);
replaceFile('src/lib/errorLogger.ts', [
    [/type\.toUpperCase\(\)/g, "(type || '').toUpperCase()"]
]);
replaceFile('src/lib/dbService.ts', [
    [/type\.toUpperCase\(\)/g, "(type || '').toUpperCase()"]
]);
replaceFile('src/components/BillingManagement.tsx', [
    [/reportName\.toUpperCase\(\)/g, "(reportName || '').toUpperCase()"]
]);

console.log("Done remaining");
