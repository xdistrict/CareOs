const fs = require('fs');
let content = fs.readFileSync('src/components/InventoryManagement.tsx', 'utf8');

content = content.replace(
  /\{isLoading \? \(\s*<TableSkeleton rows=\{5\} cols=\{6\} \/>\s*\) : filteredItems\.length > 0 \? \(/m,
  `{isLoading ? ( <TableSkeleton rows={5} cols={6} /> ) : inventory.length === 0 ? (
                <EmptyState
                  icon={Package}
                  title="Inventory Empty"
                  description="Your clinic inventory is currently empty. Start adding stock items to monitor supplies."
                  actionLabel="Add Stock Item"
                  onAction={() => setShowAddModal(true)}
                />
              ) : filteredItems.length > 0 ? (`
);

fs.writeFileSync('src/components/InventoryManagement.tsx', content, 'utf8');
