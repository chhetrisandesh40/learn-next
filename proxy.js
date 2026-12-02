import { NextResponse } from "next/server";
import { jwtVerify } from "jose";

const secret = new TextEncoder().encode(process.env.JWT_SECRET);

const PROTECTED = ["/seller", "/admin", "/orders", "/profile"];
const GUEST_ONLY = ["/login", "/signup"];

// Is there a valid token cookie?
async function isLoggedIn(request) {
  const token = request.cookies.get("token")?.value;
  if (!token) return false;

  try {
    await jwtVerify(token, secret);
    return true;
  } catch {
    return false; // expired or tampered token
  }
}

export async function proxy(request) {
  const { pathname } = request.nextUrl;
  const loggedIn = await isLoggedIn(request);

  const isProtected = PROTECTED.some(
    (path) => pathname === path || pathname.startsWith(path + "/")
  );

  // Guest tries to open a private page → send to login
  if (isProtected && !loggedIn) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Logged-in user opens login/signup → send home
 if (GUEST_ONLY.includes(pathname) && loggedIn) {
  return NextResponse.redirect(new URL("/", request.url));
  }

  

  return NextResponse.next();
}

// Run ONLY on these paths (matcher values must be constants)
export const config = {
  matcher: [
    "/seller/:path*",
    "/admin/:path*",
    "/orders/:path*",
    "/profile/:path*",
    "/login",
    "/signup",
  ],
};