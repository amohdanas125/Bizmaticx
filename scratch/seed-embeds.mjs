import { neon } from '@neondatabase/serverless';

const DATABASE_URL = "postgresql://neondb_owner:npg_Ix7Nar0zCHyk@ep-ancient-rice-aztpnwa0-pooler.c-3.ap-southeast-1.aws.neon.tech/neondb?sslmode=require";
const sql = neon(DATABASE_URL);

async function seedEmbeds() {
  const rows = await sql`SELECT id, title, client_name FROM presentations ORDER BY created_at ASC;`;
  console.log("Found", rows.length, "presentations to check.");

  // Sample embed links for Google Slides, Canva, and PowerPoint
  const samples = [
    {
      embed_type: 'google',
      embed_url: 'https://docs.google.com/presentation/d/1Xy_Z0l4T5pG-bJ-qK-8N7z_y-k/preview' // Standard preview
    },
    {
      embed_type: 'canva',
      embed_url: 'https://www.canva.com/design/DAGtest/view?embed'
    },
    {
      embed_type: 'google',
      embed_url: 'https://docs.google.com/presentation/d/e/2PACX-1vTbizmaticx/embed?start=false&loop=false&delayms=3000'
    }
  ];

  for (let i = 0; i < rows.length; i++) {
    const p = rows[i];
    const s = samples[i % samples.length];
    await sql`
      UPDATE presentations 
      SET embed_type = ${s.embed_type},
          embed_url = ${s.embed_url},
          updated_at = now()
      WHERE id = ${p.id};
    `;
    console.log(`✓ Updated "${p.title}" with ${s.embed_type.toUpperCase()} embed!`);
  }

  const updated = await sql`SELECT id, title, embed_type, embed_url FROM presentations;`;
  console.log("\nCurrent Database Presentations:");
  console.log(JSON.stringify(updated, null, 2));
}

seedEmbeds().catch(console.error);
