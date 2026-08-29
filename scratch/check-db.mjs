import { neon } from '@neondatabase/serverless';

const DATABASE_URL = "postgresql://neondb_owner:npg_Ix7Nar0zCHyk@ep-ancient-rice-aztpnwa0-pooler.c-3.ap-southeast-1.aws.neon.tech/neondb?sslmode=require";
const sql = neon(DATABASE_URL);

async function checkPresentations() {
  const rows = await sql`SELECT id, title, embed_type, embed_url, pptx_url, pdf_url FROM presentations ORDER BY created_at DESC;`;
  console.log("All presentations in DB:");
  console.log(JSON.stringify(rows, null, 2));
}

checkPresentations().catch(console.error);
