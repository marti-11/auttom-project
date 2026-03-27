import { NextResponse } from "next/server";
import { db } from "@/db";
import { admins } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getAuthAdmin } from "@/lib/api-auth";

export async function GET() {
  try {
    const auth = await getAuthAdmin();
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [admin] = await db
      .select({
        id: admins.id,
        email: admins.email,
        name: admins.name,
      })
      .from(admins)
      .where(eq(admins.id, auth.adminId))
      .limit(1);

    if (!admin) {
      return NextResponse.json({ error: "Admin not found" }, { status: 404 });
    }

    return NextResponse.json({
      adminId: admin.id,
      email: admin.email,
      name: admin.name,
    });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
