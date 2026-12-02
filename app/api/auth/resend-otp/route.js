import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { sendVerificationOtp } from "@/app/lib/otp";
import { rateLimit, tooManyRequests, getClientIp, HOUR } from "@/app/lib/rateLimit";

const EMAIL_LIMIT = 5;  // per email, per hour
const IP_LIMIT = 10;    // per IP address, per hour

export async function POST(request) {
  const body = await request.json();
  const email = String(body.email || "").trim().toLowerCase();

  if (email.length > 254) {
    return NextResponse.json({ error: "Enter a valid email address" }, { status: 400 });
  }

  // ---- Rate limiting ----
  const ipResult = await rateLimit({
    key: `resend-otp:ip:${getClientIp(request)}`,
    limit: IP_LIMIT,
    windowMs: HOUR,
  });
  if (!ipResult.allowed) return tooManyRequests(ipResult.retryAfter);

  if (email) {
    const emailResult = await rateLimit({
      key: `resend-otp:email:${email}`,
      limit: EMAIL_LIMIT,
      windowMs: HOUR,
    });
    if (!emailResult.allowed) return tooManyRequests(emailResult.retryAfter);
  }

  // ---- Normal flow (unchanged) ----
  const user = email ? await prisma.user.findUnique({ where: { email } }) : null;

  if (user && !user.emailVerified) {
    try {
      await sendVerificationOtp(user); // still has its own 60-second cooldown
    } catch (err) {
      console.error("Failed to resend OTP:", err);
    }
  }

  return NextResponse.json({ message: "If this account needs verification, a new code has been sent." });
}