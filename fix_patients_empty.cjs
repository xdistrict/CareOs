const fs = require('fs');
let content = fs.readFileSync('src/components/PatientsManagement.tsx', 'utf8');

content = content.replace(
  /\{isLoading \? \([\s\S]*?\) : filteredPatients\.length > 0 \? \(/m,
  (match) => {
    return match.replace(') : filteredPatients.length > 0 ? (', 
      `) : patients.length === 0 ? (
              <EmptyState
                icon={Users}
                title="No patients found"
                description="Your medical record database is currently empty. Click 'New Patient Registration' to create your first patient."
                actionLabel="New Patient Registration"
                onAction={() => setViewMode('registration')}
              />
            ) : filteredPatients.length > 0 ? (`
    );
  }
);
fs.writeFileSync('src/components/PatientsManagement.tsx', content, 'utf8');
