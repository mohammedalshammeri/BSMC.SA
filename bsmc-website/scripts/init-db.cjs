const { neon } = require('@neondatabase/serverless');
const sql = neon('postgresql://neondb_owner:npg_jEfZ8AivyJ2N@ep-morning-frost-amomm1uf-pooler.c-5.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require');

async function init() {
  try {
    await sql`
      CREATE TABLE IF NOT EXISTS admin_data (
        section     TEXT PRIMARY KEY,
        payload     JSONB NOT NULL DEFAULT '[]',
        updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `;
    console.log('✅ Table admin_data created successfully');

    const rows = await sql`SELECT section FROM admin_data ORDER BY section`;
    console.log('✅ Connected! Rows in table:', rows.length);
    rows.forEach(r => console.log(' -', r.section));
  } catch(e) {
    console.error('❌ Error:', e.message);
    process.exit(1);
  }
}

init();
