import { neon } from '@neondatabase/serverless';

const DATABASE_URL = "postgresql://neondb_owner:npg_Ix7Nar0zCHyk@ep-ancient-rice-aztpnwa0-pooler.c-3.ap-southeast-1.aws.neon.tech/neondb?sslmode=require";
const sql = neon(DATABASE_URL);

async function upgradeSchema() {
  console.log("Upgrading presentations table schema...");
  await sql`ALTER TABLE presentations ADD COLUMN IF NOT EXISTS embed_url TEXT;`;
  await sql`ALTER TABLE presentations ADD COLUMN IF NOT EXISTS embed_type VARCHAR(50) DEFAULT 'powerpoint';`;
  console.log("✓ Added embed_url and embed_type columns to presentations table!");

  const cols = await sql`
    SELECT column_name, data_type 
    FROM information_schema.columns 
    WHERE table_name = 'presentations';
  `;
  console.log("Current presentations columns:", cols.map(c => `${c.column_name} (${c.data_type})`));
}

upgradeSchema().catch(console.error);
