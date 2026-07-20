const fs = require('fs');
let file = fs.readFileSync('src/components/LaboratoryManagement.tsx', 'utf8');

// 1. Add new state variables
const stateRegex = /const \[typeFilter, setTypeFilter\] = useState\('All'\);/;
const newState = `const [typeFilter, setTypeFilter] = useState('All');
  const [catalogCategoryFilter, setCatalogCategoryFilter] = useState('All');
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});
  const [selectedTests, setSelectedTests] = useState<Set<string>>(new Set());
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [showFrequentOnly, setShowFrequentOnly] = useState(false);

  const toggleCategory = (category: string) => {
    setExpandedCategories(prev => ({ ...prev, [category]: !prev[category] }));
  };

  const toggleTestSelection = (testId: string) => {
    setSelectedTests(prev => {
      const newSet = new Set(prev);
      if (newSet.has(testId)) newSet.delete(testId);
      else newSet.add(testId);
      return newSet;
    });
  };

  const toggleSelectAllInCategory = (categoryTests: DiagnosticTestCatalogRecord[], isSelected: boolean) => {
    setSelectedTests(prev => {
      const newSet = new Set(prev);
      categoryTests.forEach(t => {
        if (isSelected) newSet.delete(t.id);
        else newSet.add(t.id);
      });
      return newSet;
    });
  };

  const handleToggleFavorite = (testId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const test = catalog.find(t => t.id === testId);
    if (test) {
      dbService.updateDiagnosticTest(testId, { isFavorite: !test.isFavorite });
      fetchData();
    }
  };

  const handleBulkEnableDisable = (isActive: boolean) => {
    selectedTests.forEach(id => {
      dbService.updateDiagnosticTest(id, { isActive });
    });
    fetchData();
    setSelectedTests(new Set());
    showToast(\`Successfully \${isActive ? 'enabled' : 'disabled'} selected tests.\`, 'success');
  };
`;
file = file.replace(stateRegex, newState);

// 2. Adjust filteredCatalog and group them
const catalogMemoRegex = /const filteredCatalog = useMemo\(\(\) => \{[\s\S]*?\}, \[catalog, searchQuery\]\);/;
const newCatalogMemo = `const filteredCatalog = useMemo(() => {
    let filtered = catalog.filter(c => 
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.category.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (catalogCategoryFilter !== 'All') {
      filtered = filtered.filter(c => c.category === catalogCategoryFilter);
    }
    if (showFavoritesOnly) {
      filtered = filtered.filter(c => c.isFavorite);
    }
    if (showFrequentOnly) {
      filtered = filtered.filter(c => (c.orderCount || 0) > 5); // Example threshold
    }
    return filtered;
  }, [catalog, searchQuery, catalogCategoryFilter, showFavoritesOnly, showFrequentOnly]);

  const groupedCatalog = useMemo(() => {
    const groups: Record<string, DiagnosticTestCatalogRecord[]> = {};
    filteredCatalog.forEach(test => {
      if (!groups[test.category]) groups[test.category] = [];
      groups[test.category].push(test);
    });
    return groups;
  }, [filteredCatalog]);

  const catalogCategories = useMemo(() => {
    const cats = new Set(catalog.map(c => c.category));
    return Array.from(cats).sort();
  }, [catalog]);
`;
file = file.replace(catalogMemoRegex, newCatalogMemo);

fs.writeFileSync('src/components/LaboratoryManagement.tsx', file);
