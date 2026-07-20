const fs = require('fs');
let file = fs.readFileSync('src/components/LaboratoryManagement.tsx', 'utf8');

const contentRegex = /\{activeTab === 'catalog' && \([\s\S]*?\)\s*\}(?=\s*\{\/\* Modals \*\/)/;
const newContent = `{activeTab === 'catalog' && (
          <div className="overflow-x-auto pb-24">
            {Object.keys(groupedCatalog).length > 0 ? (
              <div className="min-w-full w-full">
                {Object.entries(groupedCatalog).sort().map(([category, categoryTests]) => {
                  const isExpanded = expandedCategories[category] !== false; // Default true
                  const isAllSelected = categoryTests.length > 0 && categoryTests.every(t => selectedTests.has(t.id));
                  const isSomeSelected = categoryTests.some(t => selectedTests.has(t.id));
                  
                  return (
                    <div key={category} className="border-b border-slate-200 dark:border-slate-800 last:border-b-0">
                      <div 
                        className="flex items-center gap-3 px-4 py-3 bg-slate-50/80 dark:bg-slate-800/40 cursor-pointer hover:bg-slate-100/80 dark:hover:bg-slate-800/80 transition-colors group select-none"
                        onClick={() => toggleCategory(category)}
                      >
                        <div className="flex items-center justify-center w-6 h-6 shrink-0" onClick={e => e.stopPropagation()}>
                          <input 
                            type="checkbox" 
                            className="w-4 h-4 rounded border-slate-300 text-violet-600 focus:ring-violet-500 cursor-pointer"
                            checked={isAllSelected}
                            ref={input => { if (input) input.indeterminate = isSomeSelected && !isAllSelected; }}
                            onChange={() => toggleSelectAllInCategory(categoryTests, isAllSelected)}
                          />
                        </div>
                        <div className="flex-1 font-semibold text-sm text-slate-800 dark:text-slate-200">{category} <span className="text-slate-400 font-normal ml-1 text-xs">({categoryTests.length})</span></div>
                        <div className="text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300">
                          {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                        </div>
                      </div>
                      
                      {isExpanded && (
                        <div className="divide-y divide-slate-100 dark:divide-slate-800/50">
                          {categoryTests.map((test) => {
                            const isSelected = selectedTests.has(test.id);
                            return (
                              <div key={test.id} className={\`flex items-center gap-3 px-4 py-3 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors group \${isSelected ? 'bg-violet-50/30 dark:bg-violet-900/10' : ''}\`}>
                                <div className="flex items-center justify-center w-6 h-6 shrink-0">
                                  <input 
                                    type="checkbox" 
                                    className="w-4 h-4 rounded border-slate-300 text-violet-600 focus:ring-violet-500 cursor-pointer"
                                    checked={isSelected}
                                    onChange={() => toggleTestSelection(test.id)}
                                  />
                                </div>
                                <div className="w-8 flex justify-center shrink-0">
                                  <button onClick={(e) => handleToggleFavorite(test.id, e)} className="text-slate-300 hover:text-amber-400 focus:outline-none transition-colors">
                                    <Star className={\`w-4 h-4 \${test.isFavorite ? 'fill-amber-400 text-amber-400' : ''}\`} />
                                  </button>
                                </div>
                                <div className="w-20 shrink-0 font-mono text-xs text-slate-500">{test.code}</div>
                                <div className="flex-1 min-w-[200px]">
                                  <div className="font-medium text-sm text-slate-900 dark:text-white flex items-center gap-2">
                                    {test.name}
                                    {test.fastingRequired && <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800/50 text-[10px] font-medium tracking-wide">FASTING</span>}
                                  </div>
                                  <div className="text-xs text-slate-500 mt-0.5 flex gap-3">
                                    <span className="flex items-center gap-1"><FlaskConical className="w-3 h-3"/> {test.sampleType || 'Unknown'}</span>
                                    <span className="flex items-center gap-1"><Clock className="w-3 h-3"/> {test.turnaroundTime || '24h'}</span>
                                  </div>
                                </div>
                                <div className="w-24 shrink-0 text-sm font-medium text-slate-900 dark:text-white text-right">
                                  ₹{test.price}
                                </div>
                                <div className="w-24 shrink-0 flex justify-end">
                                  <span className={\`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border \${
                                    test.isActive ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800' :
                                    'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
                                  }\`}>
                                    {test.isActive ? 'Active' : 'Disabled'}
                                  </span>
                                </div>
                                <div className="w-12 shrink-0 flex justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                                  {(user?.role === 'Admin' || user?.role === 'Clinic Owner') && (
                                    <button onClick={(e) => { e.stopPropagation(); setSelectedCatalogTest(test); setShowTestFormModal(true); }} className="p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-700 rounded-lg transition-colors" title="Edit Test">
                                      <Edit className="w-4 h-4" />
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-10">
                <EmptyState 
                  icon={Search} 
                  title="No tests found" 
                  description="Adjust your search or filters to see available tests." 
                />
              </div>
            )}
          </div>
        )}`;

file = file.replace(contentRegex, newContent);
fs.writeFileSync('src/components/LaboratoryManagement.tsx', file);
