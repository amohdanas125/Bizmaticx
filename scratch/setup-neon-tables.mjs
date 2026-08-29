import { neon } from '@neondatabase/serverless';

const connectionString = "postgresql://neondb_owner:npg_Ix7Nar0zCHyk@ep-ancient-rice-aztpnwa0-pooler.c-3.ap-southeast-1.aws.neon.tech/neondb?sslmode=require";
const sql = neon(connectionString);

async function setupTables() {
  console.log("Setting up tables on Neon PostgreSQL...");

  await sql`
    CREATE TABLE IF NOT EXISTS presentations (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      title TEXT NOT NULL,
      client_name TEXT,
      description TEXT,
      pptx_url TEXT NOT NULL,
      pptx_path TEXT,
      pdf_url TEXT,
      pdf_path TEXT,
      page_count INTEGER,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `;
  console.log("✓ presentations table ready");

  await sql`
    CREATE TABLE IF NOT EXISTS showcase_videos (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      title TEXT,
      video_url TEXT NOT NULL,
      video_path TEXT,
      display_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `;
  console.log("✓ showcase_videos table ready");

  await sql`
    CREATE TABLE IF NOT EXISTS admin_users (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT DEFAULT 'admin',
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `;
  console.log("✓ admin_users table ready");

  const tables = await sql`
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = 'public' 
    ORDER BY table_name;
  `;
  console.log("Tables in public schema:", tables);
}

setupTables().catch(console.error);
