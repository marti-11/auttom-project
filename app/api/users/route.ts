import { NextResponse } from "next/server";
import { db } from "@/db";
import { users, companies } from "@/db/schema";
import { requireAuth } from "@/lib/api-auth";
import { userSchema } from "@/lib/validations";
import { eq, ilike, and, count } from "drizzle-orm";

export async function GET(request: Request) {
  try {
    await requireAuth();
    const { searchParams } = new URL(request.url);
    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit")) || 10));
    const search = searchParams.get("search") || "";
    const companyId = searchParams.get("companyId") || "";

    const conditions = [];
    if (search) conditions.push(ilike(users.name, `%${search}%`));
    if (companyId) conditions.push(eq(users.companyId, companyId));
    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const offset = (page - 1) * limit;

    const [data, [{ total }]] = await Promise.all([
      db
        .select({
          id: users.id,
          name: users.name,
          email: users.email,
          companyId: users.companyId,
          createdAt: users.createdAt,
          company: {
            id: companies.id,
            name: companies.name,
            industry: companies.industry,
            createdAt: companies.createdAt,
          },
        })
        .from(users)
        .leftJoin(companies, eq(users.companyId, companies.id))
        .where(where)
        .orderBy(users.createdAt)
        .limit(limit)
        .offset(offset),
      db.select({ total: count() }).from(users).where(where),
    ]);

    return NextResponse.json({ data, total, page, limit, totalPages: Math.ceil(total / limit) });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Users GET error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await requireAuth();
    const body = await request.json();
    const parsed = userSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 },
      );
    }

    const [user] = await db.insert(users).values(parsed.data).returning();
    return NextResponse.json(user, { status: 201 });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (error.message?.includes("unique")) {
      return NextResponse.json({ error: "Email already exists" }, { status: 409 });
    }
    console.error("Users POST error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
