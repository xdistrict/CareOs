const { Client } = require('pg');
const dbUrl = `postgresql://postgres.zzdjxbgcwtzlgsfoxpkh:${encodeURIComponent(process.env.SUPABASE_DB_PASSWORD)}@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres`;
const client = new Client({ connectionString: dbUrl });
client.connect()
  .then(() => client.query('SELECT current_user'))
  .then(res => {
    console.log("Success:", res.rows[0]);
    return client.end();
  })
  .catch(err => {
    console.error("Connection error pooler ap-southeast-1:", err.message);
  });
