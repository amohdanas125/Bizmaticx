import { neon } from '@neondatabase/serverless';

const connectionString = "postgresql://neondb_owner:npg_Ix7Nar0zCHyk@ep-ancient-rice-aztpnwa0-pooler.c-3.ap-southeast-1.aws.neon.tech/neondb?sslmode=require";
const sql = neon(connectionString);

async function upgradeSchema() {
  console.log("Upgrading presentations schema in Neon DB...");

  await sql`
    ALTER TABLE presentations 
    ADD COLUMN IF NOT EXISTS thumbnail_url TEXT;
  `;
  console.log("✓ Added thumbnail_url column");

  await sql`
    ALTER TABLE presentations 
    ADD COLUMN IF NOT EXISTS thumbnail_path TEXT;
  `;
  console.log("✓ Added thumbnail_path column");

  await sql`
    ALTER TABLE presentations 
    ADD COLUMN IF NOT EXISTS slides_data JSONB;
  `;
  console.log("✓ Added slides_data column");

  const cols = await sql`
    SELECT column_name, data_type 
    FROM information_schema.columns 
    WHERE table_name = 'presentations';
  `;
  console.log("Updated columns in presentations table:", cols);
}

upgradeSchema().catch(console.error);
