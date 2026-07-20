const fs = require('fs');
let file = fs.readFileSync('src/components/LaboratoryManagement.tsx', 'utf8');

const filterRegex = /\{\/\* Filters \(Catalog\) \*\/\}[\s\S]*?(?=\{\/\* Content \*\/)/;
const newFilters = `{/* Filters (Catalog) */}
      {activeTab === 'catalog' && (
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm mb-6 flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
          <div className="relative w-full md:w-96 flex-shrink-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search test name, code..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500 outline-none text-slate-900 dark:text-white"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            {selectedTests.size > 0 && (
              <div className="flex items-center gap-2 mr-2 bg-violet-50 dark:bg-violet-900/20 px-3 py-1.5 rounded-lg border border-violet-200 dark:border-violet-800/50">
                <span className="text-xs font-medium text-violet-700 dark:text-violet-400">{selectedTests.size} selected</span>
                <div className="h-4 w-px bg-violet-200 dark:bg-violet-800/50 mx-1" />
                <button onClick={() => handleBulkEnableDisable(true)} className="text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline">Enable</button>
                <span className="text-violet-300 dark:text-violet-700">•</span>
                <button onClick={() => handleBulkEnableDisable(false)} className="text-xs font-medium text-rose-600 dark:text-rose-400 hover:underline">Disable</button>
              </div>
            )}
            <select
              value={catalogCategoryFilter}
              onChange={(e) => setCatalogCategoryFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-violet-500 outline-none text-slate-900 dark:text-white text-sm"
            >
              <option value="All">All Categories</option>
              {catalogCategories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <button
              onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
              className={\`p-2 border rounded-lg flex items-center gap-2 transition-colors \${showFavoritesOnly ? 'bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-900/30 dark:border-amber-800 dark:text-amber-400' : 'bg-slate-50 border-slate-200 text-slate-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300'}\`}
              title="Toggle Favorites"
            >
              <Star className={\`w-4 h-4 \${showFavoritesOnly ? 'fill-current' : ''}\`} />
            </button>
            <button
              onClick={() => setShowFrequentOnly(!showFrequentOnly)}
              className={\`p-2 border rounded-lg flex items-center gap-2 transition-colors \${showFrequentOnly ? 'bg-violet-50 border-violet-200 text-violet-700 dark:bg-violet-900/30 dark:border-violet-800 dark:text-violet-400' : 'bg-slate-50 border-slate-200 text-slate-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300'}\`}
              title="Toggle Frequent"
            >
              <TrendingUp className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
`;

file = file.replace(filterRegex, newFilters);
fs.writeFileSync('src/components/LaboratoryManagement.tsx', file);
