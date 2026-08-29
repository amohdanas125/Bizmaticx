import { neon } from '@neondatabase/serverless';

const DATABASE_URL = "postgresql://neondb_owner:npg_Ix7Nar0zCHyk@ep-ancient-rice-aztpnwa0-pooler.c-3.ap-southeast-1.aws.neon.tech/neondb?sslmode=require";
const sql = neon(DATABASE_URL);

async function checkRowSizes() {
  const rows = await sql`
    SELECT 
      id, 
      title, 
      LENGTH(title) as title_len,
      LENGTH(slides_data::text) as slides_data_len,
      LENGTH(thumbnail_url) as thumb_len
    FROM presentations;
  `;
  console.log("Row sizes:");
  console.log(rows);
}

checkRowSizes().catch(console.error);
