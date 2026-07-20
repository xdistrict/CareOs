const fs = require('fs');

const path = 'src/components/TopNavbar.tsx';
let content = fs.readFileSync(path, 'utf8');

// Replace standard avatar image with a premium avatar
content = content.replace(/<img[^>]*src=\{user\.avatarUrl\}[^>]*>/, `
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-tr from-brand-500 to-brand-300 flex items-center justify-center text-white font-bold text-sm shadow-inner cursor-pointer hover:shadow-md transition-shadow">
              {user.avatarUrl ? (
                <img src={user.avatarUrl} alt={user.fullName} referrerPolicy="no-referrer" className="w-full h-full rounded-full object-cover" />
              ) : (
                <span className="opacity-90">{String(user?.fullName || user?.email || 'U').charAt(0).toUpperCase()}</span>
              )}
            </div>
`);

fs.writeFileSync(path, content);
console.log('Fixed TopNavbar Avatar');
