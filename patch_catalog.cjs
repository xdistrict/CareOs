const fs = require('fs');

let file = fs.readFileSync('src/lib/dbService.ts', 'utf8');

const regex = /export interface DiagnosticTestCatalogRecord \{([\s\S]*?)\}/m;
const newInterface = `export interface DiagnosticTestCatalogRecord {
  id: string;
  code: string;
  name: string;
  category: string;
  department: string;
  type: 'Pathology' | 'Imaging';
  sampleType?: string;
  price: number;
  isActive: boolean;
  parameters: Array<{ name: string; unit: string; referenceRange: string; }>;
  fastingRequired?: boolean;
  turnaroundTime?: string;
  isFavorite?: boolean;
  orderCount?: number;
}`;

file = file.replace(regex, newInterface);
fs.writeFileSync('src/lib/dbService.ts', file);
