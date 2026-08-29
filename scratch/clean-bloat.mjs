import { neon } from '@neondatabase/serverless';

const DATABASE_URL = "postgresql://neondb_owner:npg_Ix7Nar0zCHyk@ep-ancient-rice-aztpnwa0-pooler.c-3.ap-southeast-1.aws.neon.tech/neondb?sslmode=require";
const sql = neon(DATABASE_URL);

async function cleanBloatedRows() {
  console.log("Cleaning bloated slides_data...");

  // Sanitize slides_data so it only contains text structure (title, subtitle, bullets, type, slideNumber), removing huge base64 strings
  const rows = await sql`SELECT id, slides_data FROM presentations WHERE slides_data IS NOT NULL;`;
  
  for (const row of rows) {
    if (!row.slides_data) continue;
    let slides = row.slides_data;
    if (typeof slides === 'string') {
      try { slides = JSON.parse(slides); } catch (e) { continue; }
    }
    if (!Array.isArray(slides)) continue;

    const cleaned = slides.map(s => ({
      slideNumber: s.slideNumber,
      type: s.type,
      title: s.title,
      subtitle: s.subtitle,
      client: s.client,
      bullets: s.bullets || []
    }));

    await sql`
      UPDATE presentations 
      SET slides_data = ${JSON.stringify(cleaned)}::jsonb 
      WHERE id = ${row.id};
    `;
    console.log(`Cleaned row ${row.id}`);
  }

  // Also remove duplicates if any
  const count = await sql`SELECT count(*) FROM presentations;`;
  console.log("Remaining presentations count:", count);
}

cleanBloatedRows().catch(console.error);
