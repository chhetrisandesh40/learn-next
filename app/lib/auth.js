import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "./prisma";

const secret = new TextEncoder().encode(process.env.JWT_SECRET);
const COOKIE_NAME = "token";

export async function createSession(userId) {
  const token = await new SignJWT({ userId })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("7d")
    .sign(secret);

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function destroySession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

// Reads the user (with their CURRENT role) from the database
export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, secret);
    return await prisma.user.findUnique({
      where: { id: Number(payload.userId) },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    });
  } catch {
    return null;
  }
}

// RBAC gatekeeper.
//   authorize()                  -> any logged-in user
//   authorize("SELLER")          -> sellers only
//   authorize("SELLER", "ADMIN") -> sellers or admins
export async function authorize(...allowedRoles) {
  const user = await getCurrentUser();

  if (!user) {
    return { error: NextResponse.json({ error: "Not logged in" }, { status: 401 }) };
  }
  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return { error: NextResponse.json({ error: "Forbidden: you don't have permission" }, { status: 403 }) };
  }
  return { user };
}