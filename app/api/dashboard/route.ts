import { NextResponse } from "next/server";
import { db } from "@/db";
import { devices, companies, users } from "@/db/schema";
import { requireAuth } from "@/lib/api-auth";
import { eq, count, sql, desc } from "drizzle-orm";

export async function GET() {
  try {
    await requireAuth();

    const [
      [{ totalDevices }],
      [{ unauthorizedDevices }],
      [{ totalCompanies }],
      [{ totalUsers }],
      devicesPerCompany,
      recentDevices,
    ] = await Promise.all([
      db.select({ totalDevices: count() }).from(devices),
      db
        .select({ unauthorizedDevices: count() })
        .from(devices)
        .where(eq(devices.isAuthorized, false)),
      db.select({ totalCompanies: count() }).from(companies),
      db.select({ totalUsers: count() }).from(users),
      db
        .select({
          company: companies.name,
          total: count(),
          authorized: sql<number>`count(*) filter (where ${devices.isAuthorized} = true)`,
          unauthorized: sql<number>`count(*) filter (where ${devices.isAuthorized} = false)`,
        })
        .from(devices)
        .leftJoin(companies, eq(devices.companyId, companies.id))
        .groupBy(companies.name),
      db
        .select({
          id: devices.id,
          name: devices.name,
          serialNumber: devices.serialNumber,
          type: devices.type,
          isAuthorized: devices.isAuthorized,
          companyId: devices.companyId,
          createdAt: devices.createdAt,
          company: {
            id: companies.id,
            name: companies.name,
            industry: companies.industry,
            createdAt: companies.createdAt,
          },
        })
        .from(devices)
        .leftJoin(companies, eq(devices.companyId, companies.id))
        .orderBy(desc(devices.createdAt))
        .limit(5),
    ]);

    return NextResponse.json({
      totalDevices,
      unauthorizedDevices,
      totalCompanies,
      totalUsers,
      devicesPerCompany,
      recentDevices,
    });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Dashboard GET error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
