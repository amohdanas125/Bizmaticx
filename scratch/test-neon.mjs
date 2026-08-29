import { neon } from '@neondatabase/serverless';
// Test script to check Neon connection
const connectionString = "postgresql://neondb_owner:npg_Ix7Nar0zCHyk@ep-ancient-rice-aztpnwa0-pooler.c-3.ap-southeast-1.aws.neon.tech/neondb?sslmode=require";

async function test() {
  try {
    const sql = neon(connectionString);
    const result = await sql`SELECT version();`;
    console.log("Neon Connected Successfully!", result);
  } catch (err) {
    console.error("Neon Connection Error:", err);
  }
}

test();
