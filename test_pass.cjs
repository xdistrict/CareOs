const { Client } = require('pg');
async function test(pass) {
  const client = new Client({
    host: 'db.zzdjxbgcwtzlgsfoxpkh.supabase.co',
    port: 5432,
    user: 'postgres',
    password: pass,
    database: 'postgres',
    ssl: { rejectUnauthorized: false }
  });
  try {
    await client.connect();
    console.log("Success with password:", pass);
    await client.end();
    return true;
  } catch (err) {
    return false;
  }
}

async function run() {
  const passes = ['postgres', 'admin', 'root', 'password', 'zzdjxbgcwtzlgsfoxpkh', 'Password@9699'];
  for (const p of passes) {
    if (await test(p)) return;
  }
  console.log("None worked.");
}
run();
