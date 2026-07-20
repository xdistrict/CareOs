const { Client } = require('pg');
const url = new URL(process.env.VITE_SUPABASE_URL);
const projectRef = url.hostname.split('.')[0];
const dbUrl = `postgresql://postgres:${process.env.SUPABASE_DB_PASSWORD}@db.${projectRef}.supabase.co:5432/postgres`;
console.log("Connecting to", `db.${projectRef}.supabase.co`);

const client = new Client({ connectionString: dbUrl });
client.connect()
  .then(() => client.query('SELECT NOW()'))
  .then(res => {
    console.log("Success:", res.rows[0]);
    return client.end();
  })
  .catch(err => console.error("Error:", err.message));
