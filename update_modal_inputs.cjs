const fs = require('fs');
let file = fs.readFileSync('src/components/LaboratoryManagement.tsx', 'utf8');

const regex = /<form id="testForm" onSubmit=\{handleSubmit\} className="space-y-5">[\s\S]*?<\/form>/;
const match = file.match(regex);

if (match) {
  let newFormCode = match[0].replace(
    /<div>\s*<label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Sample Type<\/label>\s*<input type="text" value=\{sampleType\} onChange=\{e => setSampleType\(e.target.value\)\} className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none" \/>\s*<\/div>/,
    `<div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Sample Type</label>
                <input type="text" value={sampleType} onChange={e => setSampleType(e.target.value)} className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Turnaround Time</label>
                <input type="text" placeholder="e.g. 24 Hours" value={turnaroundTime} onChange={e => setTurnaroundTime(e.target.value)} className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none" />
              </div>
              <div className="flex items-center gap-2 sm:col-span-2 mt-2">
                <input type="checkbox" id="fastingReq" checked={fastingRequired} onChange={e => setFastingRequired(e.target.checked)} className="w-4 h-4 rounded border-slate-300 text-violet-600 focus:ring-violet-500" />
                <label htmlFor="fastingReq" className="text-sm font-medium text-slate-700 dark:text-slate-300">Fasting Required</label>
              </div>`
  );
  
  file = file.replace(regex, newFormCode);
  fs.writeFileSync('src/components/LaboratoryManagement.tsx', file);
  console.log("Updated form inputs");
}
