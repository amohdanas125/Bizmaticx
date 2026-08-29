import { neon } from '@neondatabase/serverless';

const connectionString = "postgresql://neondb_owner:npg_Ix7Nar0zCHyk@ep-ancient-rice-aztpnwa0-pooler.c-3.ap-southeast-1.aws.neon.tech/neondb?sslmode=require";
const sql = neon(connectionString);

async function checkRows() {
  const rows = await sql`SELECT * FROM presentations;`;
  console.log("Current presentations in Neon DB:", JSON.stringify(rows, null, 2));
}

checkRows();
