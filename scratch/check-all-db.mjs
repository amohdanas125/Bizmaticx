import { neon } from '@neondatabase/serverless';

const DATABASE_URL = "postgresql://neondb_owner:npg_Ix7Nar0zCHyk@ep-ancient-rice-aztpnwa0-pooler.c-3.ap-southeast-1.aws.neon.tech/neondb?sslmode=require";
const sql = neon(DATABASE_URL);

async function checkDb() {
  const presentations = await sql`SELECT id, title, pptx_url, thumbnail_url, page_count, created_at FROM presentations ORDER BY created_at DESC;`;
  const showcase = await sql`SELECT id, title, video_url, video_path, display_order, created_at FROM showcase_videos ORDER BY display_order ASC;`;

  console.log("=== PRESENTATIONS IN DB ===");
  console.log(JSON.stringify(presentations, null, 2));

  console.log("\n=== SHOWCASE VIDEOS IN DB ===");
  console.log(JSON.stringify(showcase, null, 2));
}

checkDb().catch(console.error);
