import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/app/lib/prisma";
import { sendVerificationOtp } from "@/app/lib/otp";

const SIGNUP_ROLES = ["USER", "SELLER"];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request) {
  const body = await request.json();
  const { name, password, role } = body;
  const email = String(body.email || "").trim().toLowerCase();

  if (!name || !email || !password) {
    return NextResponse.json({ error: "name, email and password are required" }, { status: 400 });
  }
  if (!EMAIL_PATTERN.test(email)) {
    return NextResponse.json({ error: "Enter a valid email address" }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 });
  }

  const existing = await prisma.user.findUnique({ where: { email } });

  // A verified account really owns this email
  if (existing?.emailVerified) {
    return NextResponse.json({ error: "Email already in use" }, { status: 409 });
  }

  const data = {
    name,
    password: await bcrypt.hash(password, 10),
    role: SIGNUP_ROLES.includes(role) ? role : "USER",
  };

  // Unverified leftover from an abandoned signup? Reuse it instead of blocking the email
  const user = existing
    ? await prisma.user.update({ where: { id: existing.id }, data })
    : await prisma.user.create({ data: { ...data, email } });

  try {
    await sendVerificationOtp(user);
  } catch (err) {
    console.error("Failed to send OTP email:", err);
    return NextResponse.json({ error: "We couldn't send the verification email. Please try again." }, { status: 500 });
  }

  // NO session here: the user is not logged in until the email is verified
  return NextResponse.json({ message: "Verification code sent", email: user.email }, { status: 201 });
}