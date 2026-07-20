const fs = require('fs');
let content = fs.readFileSync('src/components/LaboratoryManagement.tsx', 'utf8');

content = content.replace(
  /\{isLoading \? \(\s*<TableSkeleton rows=\{5\} cols=\{6\} \/>\s*\) : filteredReports\.length > 0 \? \(/m,
  `{isLoading ? ( <TableSkeleton rows={5} cols={6} /> ) : labReports.length === 0 ? (
                <EmptyState
                  icon={FlaskConical}
                  title="No laboratory records"
                  description="There are no diagnostic reports in the system. Create a new lab order to begin tracking."
                  actionLabel="New Lab Order"
                  onAction={() => setShowAddModal(true)}
                />
              ) : filteredReports.length > 0 ? (`
);

fs.writeFileSync('src/components/LaboratoryManagement.tsx', content, 'utf8');
