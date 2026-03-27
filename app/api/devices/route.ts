import { NextResponse } from "next/server";
import { db } from "@/db";
import { devices, companies } from "@/db/schema";
import { requireAuth } from "@/lib/api-auth";
import { deviceSchema } from "@/lib/validations";
import { eq, ilike, and, count } from "drizzle-orm";

export async function GET(request: Request) {
  try {
    await requireAuth();
    const { searchParams } = new URL(request.url);
    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit")) || 10));
    const search = searchParams.get("search") || "";
    const companyId = searchParams.get("companyId") || "";
    const isAuthorized = searchParams.get("isAuthorized");
    const type = searchParams.get("type") || "";

    const conditions = [];
    if (search) conditions.push(ilike(devices.serialNumber, `%${search}%`));
    if (companyId) conditions.push(eq(devices.companyId, companyId));
    if (isAuthorized === "true") conditions.push(eq(devices.isAuthorized, true));
    if (isAuthorized === "false") conditions.push(eq(devices.isAuthorized, false));
    if (type) conditions.push(eq(devices.type, type as any));
    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const offset = (page - 1) * limit;

    const [data, [{ total }]] = await Promise.all([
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
        .where(where)
        .orderBy(devices.createdAt)
        .limit(limit)
        .offset(offset),
      db.select({ total: count() }).from(devices).where(where),
    ]);

    return NextResponse.json({ data, total, page, limit, totalPages: Math.ceil(total / limit) });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Devices GET error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await requireAuth();
    const body = await request.json();
    const parsed = deviceSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 },
      );
    }

    const [device] = await db.insert(devices).values(parsed.data).returning();
    return NextResponse.json(device, { status: 201 });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (error.message?.includes("unique")) {
      return NextResponse.json({ error: "Serial number already exists" }, { status: 409 });
    }
    console.error("Devices POST error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
