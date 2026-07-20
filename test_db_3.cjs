const { Client } = require('pg');
const dbUrl = `postgresql://postgres:${encodeURIComponent(process.env.SUPABASE_DB_PASSWORD)}@db.zzdjxbgcwtzlgsfoxpkh.supabase.co:5432/postgres`;
console.log("Connecting...");
const client = new Client({ connectionString: dbUrl });
client.connect()
  .then(() => client.query('SELECT current_user, current_database();'))
  .then(res => {
    console.log("Success:", res.rows[0]);
    return client.end();
  })
  .catch(err => {
    console.error("Connection error:", err.message);
  });
