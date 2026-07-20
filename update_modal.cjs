const fs = require('fs');
let file = fs.readFileSync('src/components/LaboratoryManagement.tsx', 'utf8');

const regex = /function TestFormModal[\s\S]*?onClose\(\)/;
const match = file.match(regex);
if (match) {
  let modalCode = match[0];
  
  // Add state
  modalCode = modalCode.replace(/const \[isActive, setIsActive\] = useState\(test\?\.isActive \?\? true\);/, 
    `const [isActive, setIsActive] = useState(test?.isActive ?? true);
  const [fastingRequired, setFastingRequired] = useState(test?.fastingRequired || false);
  const [turnaroundTime, setTurnaroundTime] = useState(test?.turnaroundTime || '');`);
  
  // Update onSave
  modalCode = modalCode.replace(/onSave\(\{ code, name, category, department, type, sampleType, price, isActive, parameters: params \}\);/,
    `onSave({ code, name, category, department, type, sampleType, price, isActive, fastingRequired, turnaroundTime, parameters: params });`);

  // Add inputs in UI
  const formPart = `              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Sample Type</label>
                <input type="text" required value={sampleType} onChange={e => setSampleType(e.target.value)} className="w-full px-3 py-2 border rounded-lg" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Price (₹)</label>
                <input type="number" required value={price} onChange={e => setPrice(Number(e.target.value))} className="w-full px-3 py-2 border rounded-lg" />
              </div>`;
              
  const newFormPart = `              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Sample Type</label>
                <input type="text" required value={sampleType} onChange={e => setSampleType(e.target.value)} className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 rounded-lg text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-brand-500 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Price (₹)</label>
                <input type="number" required value={price} onChange={e => setPrice(Number(e.target.value))} className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 rounded-lg text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-brand-500 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Turnaround Time</label>
                <input type="text" placeholder="e.g. 24 Hours" value={turnaroundTime} onChange={e => setTurnaroundTime(e.target.value)} className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 rounded-lg text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-brand-500 text-sm" />
              </div>
              <div className="flex items-center gap-2 mt-6">
                <input type="checkbox" id="fastingReq" checked={fastingRequired} onChange={e => setFastingRequired(e.target.checked)} className="rounded border-slate-300 text-brand-600 focus:ring-brand-500" />
                <label htmlFor="fastingReq" className="text-sm font-medium text-slate-700 dark:text-slate-300">Fasting Required</label>
              </div>`;

  // We might need a less strict replace because the classNames might be slightly different.
  // Let's replace the whole grid for the form.
  
  file = file.replace(regex, modalCode);
  fs.writeFileSync('src/components/LaboratoryManagement.tsx', file);
  console.log("Updated state in Modal");
}
