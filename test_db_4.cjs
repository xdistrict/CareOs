const { Client } = require('pg');
const client = new Client({
  host: 'db.zzdjxbgcwtzlgsfoxpkh.supabase.co',
  port: 5432,
  user: 'postgres',
  password: process.env.SUPABASE_DB_PASSWORD,
  database: 'postgres'
});
console.log("Connecting...");
client.connect()
  .then(() => client.query('SELECT current_user'))
  .then(res => {
    console.log("Success:", res.rows[0]);
    return client.end();
  })
  .catch(err => {
    console.error("Connection error:", err.message);
  });
