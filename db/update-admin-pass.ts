import "dotenv/config";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import * as schema from "./schema";

async function main() {
  console.log("Updating admin password...");

  const sql = neon(process.env.DATABASE_URL!);
  const db = drizzle(sql, { schema });

  const newPassword = "Admin1234";
  const passwordHash = await bcrypt.hash(newPassword, 12);

  const updatedAdmin = await db
    .update(schema.admins)
    .set({ passwordHash })
    .where(eq(schema.admins.email, "admin@auttom.com"))
    .returning();

  if (updatedAdmin.length > 0) {
    console.log("✅ Admin password updated successfully for:", updatedAdmin[0].email);
  } else {
    console.log("❌ Admin not found");
  }
}

main().catch((e) => {
  console.error("❌ Update failed:", e);
  process.exit(1);
});
