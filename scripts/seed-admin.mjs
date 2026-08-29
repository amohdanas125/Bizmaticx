import { neon } from '@neondatabase/serverless';
import crypto from 'crypto';

const DATABASE_URL = process.env.DATABASE_URL || "postgresql://neondb_owner:npg_Ix7Nar0zCHyk@ep-ancient-rice-aztpnwa0-pooler.c-3.ap-southeast-1.aws.neon.tech/neondb?sslmode=require";
const sql = neon(DATABASE_URL);

/**
 * Hash password with PBKDF2 and random salt
 */
export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password, storedHash) {
  const [salt, originalHash] = storedHash.split(':');
  if (!salt || !originalHash) return false;
  const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(originalHash, 'hex'));
}

async function seedAdmin() {
  const email = (process.argv[2] || "admin@bizmaticx.com").toLowerCase().trim();
  const password = process.argv[3] || "Admin@123456";

  console.log(`\nSeeding Admin Account in Neon DB:`);
  console.log(`Email: ${email}`);
  console.log(`Password: ${password}`);

  const passwordHash = hashPassword(password);

  // Check if admin already exists
  const existing = await sql`SELECT id, email FROM admin_users WHERE email = ${email}`;

  if (existing.length > 0) {
    await sql`
      UPDATE admin_users 
      SET password_hash = ${passwordHash}
      WHERE email = ${email}
    `;
    console.log(`✓ Admin user '${email}' password updated successfully!`);
  } else {
    await sql`
      INSERT INTO admin_users (email, password_hash, role)
      VALUES (${email}, ${passwordHash}, 'admin')
    `;
    console.log(`✓ Admin user '${email}' created successfully!`);
  }
}

seedAdmin().catch((err) => {
  console.error("Error seeding admin user:", err);
  process.exit(1);
});
