const fs = require('fs');
let content = fs.readFileSync('src/components/AuthView.tsx', 'utf8');

content = content.replace(
  /<button[\s\S]*?Instant Verification \(Skip Check\)[\s\S]*?<\/button>/m,
  `<button
                    onClick={() => setAuthMode('signin')}
                    className="mt-4 px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs rounded-xl transition-colors shadow-sm flex items-center gap-2 cursor-pointer"
                  >
                    <span>Return to Login</span>
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </button>`
);

fs.writeFileSync('src/components/AuthView.tsx', content, 'utf8');
