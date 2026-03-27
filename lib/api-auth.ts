import { cookies } from "next/headers";
import { verifyToken, type JwtPayload } from "./auth";

export async function getAuthAdmin(): Promise<JwtPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  if (!token) return null;
  return await verifyToken(token);
}

export async function requireAuth(): Promise<JwtPayload> {
  const admin = await getAuthAdmin();
  if (!admin) {
    throw new Error("Unauthorized");
  }
  return admin;
}
