const { Client } = require('pg');
const url = new URL(process.env.VITE_SUPABASE_URL);
const projectRef = url.hostname.split('.')[0];

// The Supabase transaction pooler runs on port 6543
// Connection string format: postgres://postgres.[project-ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres
// But we don't know the pooler host!
// What if we just use db.projectRef.supabase.co with user postgres? Wait, the password might be different, or SUPABASE_DB_PASSWORD is wrong?
console.log("Password length:", process.env.SUPABASE_DB_PASSWORD?.length);
