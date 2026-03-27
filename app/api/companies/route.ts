import { NextResponse } from "next/server";
import { db } from "@/db";
import { companies } from "@/db/schema";
import { requireAuth } from "@/lib/api-auth";
import { companySchema } from "@/lib/validations";
import { ilike, sql, count } from "drizzle-orm";

export async function GET(request: Request) {
  try {
    await requireAuth();
    const { searchParams } = new URL(request.url);
    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit")) || 10));
    const search = searchParams.get("search") || "";

    const where = search ? ilike(companies.name, `%${search}%`) : undefined;
    const offset = (page - 1) * limit;

    const [data, [{ total }]] = await Promise.all([
      db
        .select()
        .from(companies)
        .where(where)
        .orderBy(companies.createdAt)
        .limit(limit)
        .offset(offset),
      db.select({ total: count() }).from(companies).where(where),
    ]);

    return NextResponse.json({
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Companies GET error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await requireAuth();
    const body = await request.json();
    const parsed = companySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 },
      );
    }

    const [company] = await db
      .insert(companies)
      .values(parsed.data)
      .returning();

    return NextResponse.json(company, { status: 201 });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Companies POST error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
