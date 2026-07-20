const fs = require('fs');

const authFile = 'src/contexts/AuthContext.tsx';
let authContent = fs.readFileSync(authFile, 'utf8');

authContent = authContent.replace(/export interface SupabaseConfig \{[\s\S]*?\}/, `export interface SupabaseConfig {
  url: string;
  anonKey: string;
  isConnected: boolean;
}`);

authContent = authContent.replace(/updateSupabaseConfig: \(url: string, key: string, useMock: boolean\) => void;/g, `updateSupabaseConfig: (url: string, key: string) => void;`);
authContent = authContent.replace(/const updateSupabaseConfig = \(url: string, anonKey: string, useMock: boolean\) => \{[\s\S]*?logAction/m, `const updateSupabaseConfig = (url: string, anonKey: string) => {
    const isConnected = url.trim().length > 0 && anonKey.trim().length > 0;
    setSupabaseConfig({ url, anonKey, isConnected });
    logAction`);
    
authContent = authContent.replace(/Mode: \${useMock \? 'Simulation' : 'Live'}/, "");

fs.writeFileSync(authFile, authContent);
