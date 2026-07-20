const { Client } = require('pg');
const client = new Client({
  host: 'db.zzdjxbgcwtzlgsfoxpkh.supabase.co',
  port: 5432,
  user: 'postgres',
  password: process.env.SUPABASE_DB_PASSWORD,
  database: 'postgres',
  ssl: { rejectUnauthorized: false }
});
console.log("Connecting with SSL...");
client.connect()
  .then(() => client.query('SELECT current_user, current_database()'))
  .then(res => {
    console.log("Success:", res.rows[0]);
    return client.end();
  })
  .catch(err => {
    console.error("Connection error:", err.message);
  });
