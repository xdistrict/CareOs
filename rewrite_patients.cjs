const fs = require('fs');

let file = fs.readFileSync('src/components/PatientsManagement.tsx', 'utf8');

// The file currently has a div-based list, let's transform it to a sleek HTML table.
const regex = /<div className="divide-y divide-slate-100 dark:divide-slate-800">[\s\S]*?<\/div>\s*\)\s*:\s*\(/;

const newTable = `
<div className="overflow-x-auto w-full">
  <table className="w-full text-left border-collapse whitespace-nowrap">
    <thead className="sticky top-0 bg-slate-50/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/60 dark:border-slate-800/60 z-10">
      <tr>
        <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Patient Details</th>
        <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Contact</th>
        <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Demographics</th>
        <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Balance (₹)</th>
        <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Status</th>
        <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Actions</th>
      </tr>
    </thead>
    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
      {filteredPatients.map((p) => (
        <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors group">
          <td className="px-5 py-3" onClick={() => handleSelectPatient(p)}>
            <div className="flex items-center gap-3 cursor-pointer">
              <img src={p.photoUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150'} alt={p.name} className="h-9 w-9 rounded-full object-cover border border-slate-200 dark:border-slate-700" />
              <div>
                <div className="font-semibold text-sm text-slate-900 dark:text-white group-hover:text-brand-600 transition-colors">{p.name}</div>
                <div className="text-[10px] font-mono text-slate-500 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded inline-block mt-1">{p.regNo}</div>
              </div>
            </div>
          </td>
          <td className="px-5 py-3">
            <div className="text-xs text-slate-600 dark:text-slate-300 flex flex-col gap-0.5">
              <span className="font-mono">{p.phone}</span>
              <span className="text-[10px] text-slate-400 truncate max-w-[120px]">{p.email || '—'}</span>
            </div>
          </td>
          <td className="px-5 py-3">
            <div className="text-xs text-slate-600 dark:text-slate-300">
              {p.age}y • {p.gender} {p.bloodGroup ? <span className="font-bold text-rose-500 ml-1">• {p.bloodGroup}</span> : ''}
            </div>
          </td>
          <td className="px-5 py-3 text-right">
            <div className="text-xs font-mono font-medium text-slate-900 dark:text-white">{(p.outstandingBalance || 0).toLocaleString('en-IN')}</div>
          </td>
          <td className="px-5 py-3 text-right">
            <span className={\`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase \${p.status === 'Active' || !p.status ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400' : 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400'}\`}>
              {p.status || 'Active'}
            </span>
          </td>
          <td className="px-5 py-3 text-right">
            <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              {showTrash ? (
                <button onClick={(e) => { e.stopPropagation(); handleRestorePatient(p); }} className="premium-button btn-secondary px-2 py-1 text-[10px]">Restore</button>
              ) : (
                <>
                  <button onClick={(e) => { e.stopPropagation(); handleSelectPatient(p); }} className="p-1.5 text-slate-400 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-900/30 rounded-lg transition-colors"><Edit2 className="w-4 h-4" /></button>
                  <button onClick={(e) => { e.stopPropagation(); handleDeletePatient(p); }} className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30 rounded-lg transition-colors"><Trash2 className="w-4 h-4" /></button>
                </>
              )}
            </div>
          </td>
        </tr>
      ))}
    </tbody>
  </table>
</div>
) : (
`;

file = file.replace(regex, newTable);
fs.writeFileSync('src/components/PatientsManagement.tsx', file);
