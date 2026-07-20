const fs = require('fs');
let css = fs.readFileSync('src/index.css', 'utf8');

const scales = `
  /* Semantic color scales */
  --color-success-50: #f0fdf4;
  --color-success-100: #dcfce7;
  --color-success-200: #bbf7d0;
  --color-success-300: #86efac;
  --color-success-400: #4ade80;
  --color-success-500: #16a34a; /* Target */
  --color-success-600: #15803d;
  --color-success-700: #166534;
  --color-success-800: #14532d;
  --color-success-900: #14532d;
  --color-success-950: #052e16;

  --color-warning-50: #fffbeb;
  --color-warning-100: #fef3c7;
  --color-warning-200: #fde68a;
  --color-warning-300: #fcd34d;
  --color-warning-400: #fbbf24;
  --color-warning-500: #f59e0b; /* Target */
  --color-warning-600: #d97706;
  --color-warning-700: #b45309;
  --color-warning-800: #92400e;
  --color-warning-900: #78350f;
  --color-warning-950: #451a03;

  --color-danger-50: #fef2f2;
  --color-danger-100: #fee2e2;
  --color-danger-200: #fecaca;
  --color-danger-300: #fca5a5;
  --color-danger-400: #f87171;
  --color-danger-500: #dc2626; /* Target */
  --color-danger-600: #b91c1c;
  --color-danger-700: #991b1b;
  --color-danger-800: #7f1d1d;
  --color-danger-900: #7f1d1d;
  --color-danger-950: #450a0a;
`;

css = css.replace('--color-success-500: #16a34a;', scales);
fs.writeFileSync('src/index.css', css);
console.log('Appended color scales');
