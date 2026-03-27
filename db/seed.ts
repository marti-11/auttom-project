import "dotenv/config";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import bcrypt from "bcryptjs";
import * as schema from "./schema";

async function seed() {
  console.log("🌱 Seeding database...");

  const sql = neon(process.env.DATABASE_URL!);
  const db = drizzle(sql, { schema });

  // ── Admin ──────────────────────────────────────────────────────────────
  const passwordHash = await bcrypt.hash("admin123", 12);
  const [admin] = await db
    .insert(schema.admins)
    .values({
      email: "admin@auttom.com",
      passwordHash,
      name: "Admin",
    })
    .onConflictDoNothing()
    .returning();

  if (admin) {
    console.log("✅ Admin created:", admin.email);
  } else {
    console.log("ℹ️  Admin already exists");
  }

  // ── Companies ──────────────────────────────────────────────────────────
  const companyData = [
    { name: "Acme Manufacturing", industry: "Manufacturing" },
    { name: "TechVision Labs", industry: "Technology" },
    { name: "GreenEnergy Corp", industry: "Energy" },
    { name: "SecureNet Systems", industry: "Cybersecurity" },
    { name: "MediTrack Health", industry: "Healthcare" },
  ];

  const insertedCompanies = await db
    .insert(schema.companies)
    .values(companyData)
    .onConflictDoNothing()
    .returning();

  if (insertedCompanies.length > 0) {
    console.log(`✅ ${insertedCompanies.length} companies created`);
  } else {
    console.log("ℹ️  Companies already exist");
  }

  // fetch all for FK references
  const allCompanies = await db.select().from(schema.companies);

  // ── Users ──────────────────────────────────────────────────────────────
  const userData = [
    { name: "Alice Walker", email: "alice@acme.com", companyId: allCompanies[0]?.id },
    { name: "Bob Chen", email: "bob@acme.com", companyId: allCompanies[0]?.id },
    { name: "Clara Diaz", email: "clara@techvision.com", companyId: allCompanies[1]?.id },
    { name: "David Kim", email: "david@techvision.com", companyId: allCompanies[1]?.id },
    { name: "Eva Martinez", email: "eva@greenenergy.com", companyId: allCompanies[2]?.id },
    { name: "Frank Osei", email: "frank@securenet.com", companyId: allCompanies[3]?.id },
    { name: "Grace Lin", email: "grace@meditrack.com", companyId: allCompanies[4]?.id },
    { name: "Henry Park", email: "henry@meditrack.com", companyId: allCompanies[4]?.id },
  ].filter((u) => u.companyId);

  const insertedUsers = await db
    .insert(schema.users)
    .values(userData as typeof schema.users.$inferInsert[])
    .onConflictDoNothing()
    .returning();

  if (insertedUsers.length > 0) {
    console.log(`✅ ${insertedUsers.length} users created`);
  } else {
    console.log("ℹ️  Users already exist");
  }

  // ── Devices ────────────────────────────────────────────────────────────
  const deviceData = [
    { name: "Temperature Sensor A1", serialNumber: "SN-TEMP-001", type: "sensor" as const, isAuthorized: true, companyId: allCompanies[0]?.id },
    { name: "Pressure Sensor A2", serialNumber: "SN-PRES-002", type: "sensor" as const, isAuthorized: true, companyId: allCompanies[0]?.id },
    { name: "Main Gateway", serialNumber: "SN-GATE-003", type: "gateway" as const, isAuthorized: true, companyId: allCompanies[0]?.id },
    { name: "Floor Controller", serialNumber: "SN-CTRL-004", type: "controller" as const, isAuthorized: false, companyId: allCompanies[0]?.id },
    { name: "CCTV Camera 1", serialNumber: "SN-CAM-005", type: "camera" as const, isAuthorized: true, companyId: allCompanies[1]?.id },
    { name: "Motion Sensor B1", serialNumber: "SN-MOT-006", type: "sensor" as const, isAuthorized: false, companyId: allCompanies[1]?.id },
    { name: "Edge Gateway TV-1", serialNumber: "SN-GATE-007", type: "gateway" as const, isAuthorized: true, companyId: allCompanies[1]?.id },
    { name: "Solar Meter M1", serialNumber: "SN-MET-008", type: "meter" as const, isAuthorized: true, companyId: allCompanies[2]?.id },
    { name: "Wind Actuator W1", serialNumber: "SN-ACT-009", type: "actuator" as const, isAuthorized: false, companyId: allCompanies[2]?.id },
    { name: "Grid Controller G1", serialNumber: "SN-CTRL-010", type: "controller" as const, isAuthorized: true, companyId: allCompanies[2]?.id },
    { name: "Firewall Sensor F1", serialNumber: "SN-FW-011", type: "sensor" as const, isAuthorized: true, companyId: allCompanies[3]?.id },
    { name: "Network Camera N1", serialNumber: "SN-CAM-012", type: "camera" as const, isAuthorized: false, companyId: allCompanies[3]?.id },
    { name: "Patient Sensor P1", serialNumber: "SN-PAT-013", type: "sensor" as const, isAuthorized: true, companyId: allCompanies[4]?.id },
    { name: "Room Actuator R1", serialNumber: "SN-RM-014", type: "actuator" as const, isAuthorized: true, companyId: allCompanies[4]?.id },
    { name: "Vitals Gateway V1", serialNumber: "SN-VIT-015", type: "gateway" as const, isAuthorized: false, companyId: allCompanies[4]?.id },
  ].filter((d) => d.companyId);

  const insertedDevices = await db
    .insert(schema.devices)
    .values(deviceData as typeof schema.devices.$inferInsert[])
    .onConflictDoNothing()
    .returning();

  if (insertedDevices.length > 0) {
    console.log(`✅ ${insertedDevices.length} devices created`);
  } else {
    console.log("ℹ️  Devices already exist");
  }

  console.log("\n🎉 Seed complete!");
  console.log("   Admin login:  admin@auttom.com / admin123");
}

seed().catch((e) => {
  console.error("❌ Seed failed:", e);
  process.exit(1);
});
