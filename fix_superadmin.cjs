const fs = require('fs');
let content = fs.readFileSync('src/components/SuperAdminConsole.tsx', 'utf8');

content = content.replace(/const initialKeys: ApiKey\[\] = \[[^]*?\];/m, 'const initialKeys: ApiKey[] = [];');
content = content.replace(/const initialWebhooks: Webhook\[\] = \[[^]*?\];/m, 'const initialWebhooks: Webhook[] = [];');
content = content.replace(/const initialAnnouncements: BroadcastAnnouncement\[\] = \[[^]*?\];/m, 'const initialAnnouncements: BroadcastAnnouncement[] = [];');
content = content.replace(/const initial: SystemBackup\[\] = \[[^]*?\];/m, 'const initial: SystemBackup[] = [];');
content = content.replace(/const mockClinics: Clinic\[\] = \[[^]*?\];/m, 'const mockClinics: Clinic[] = [];');
content = content.replace(/const mockGlobalUsers: UserProfile\[\] = \[[^]*?\];/m, 'const mockGlobalUsers: UserProfile[] = [];');

fs.writeFileSync('src/components/SuperAdminConsole.tsx', content, 'utf8');
