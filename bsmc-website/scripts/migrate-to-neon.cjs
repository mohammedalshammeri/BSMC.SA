const { neon } = require('@neondatabase/serverless');
const fs = require('fs');
const path = require('path');

const DB_URL = process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_jEfZ8AivyJ2N@ep-morning-frost-amomm1uf-pooler.c-5.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require';
const sql = neon(DB_URL);
const DATA_DIR = path.join(__dirname, '../public/data');

async function migrate() {
  const files = fs.readdirSync(DATA_DIR).filter(f => f.endsWith('.json'));
  let migrated = 0, skipped = 0;

  for (const file of files) {
    const section = path.basename(file, '.json');
    const raw = fs.readFileSync(path.join(DATA_DIR, file), 'utf-8');
    let payload;
    try { payload = JSON.parse(raw); } catch { console.warn(`⚠️  Skip ${section} — invalid JSON`); skipped++; continue; }
    if (!Array.isArray(payload)) { console.warn(`⚠️  Skip ${section} — not an array`); skipped++; continue; }

    await sql`
      INSERT INTO admin_data (section, payload, updated_at)
      VALUES (${section}, ${JSON.stringify(payload)}::jsonb, now())
      ON CONFLICT (section)
      DO UPDATE SET payload = ${JSON.stringify(payload)}::jsonb, updated_at = now()
    `;

    console.log(`✅ ${section.padEnd(30)} ${payload.length} records`);
    migrated++;
  }

  console.log(`\n🎉 Done — ${migrated} sections migrated, ${skipped} skipped`);
}

migrate().catch(e => { console.error('❌', e.message); process.exit(1); });
