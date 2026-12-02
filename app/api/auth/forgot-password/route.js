import { NextResponse, after } from "next/server";
import crypto from "crypto";
import { prisma } from "@/app/lib/prisma";
import { sendMail } from "@/app/lib/mail";
import { resetEmail } from "@/app/lib/emailTemplates";
import { hashCode } from "@/app/lib/otp";
import { rateLimit, tooManyRequests, getClientIp, HOUR } from "@/app/lib/rateLimit";

const RESET_TTL_MS = 15 * 60 * 1000;

const EMAIL_LIMIT = 3;  // per email, per hour
const IP_LIMIT = 10;    // per IP address, per hour

export async function POST(request) {
  const body = await request.json();
  const email = String(body.email || "").trim().toLowerCase();

  // A giant "email" would become a giant database key
  if (email.length > 254) {
    return NextResponse.json({ error: "Enter a valid email address" }, { status: 400 });
  }

  // ---- Rate limiting ----
  // Check the IP first (it also covers requests with no email).
  const ipResult = await rateLimit({
    key: `forgot:ip:${getClientIp(request)}`,
    limit: IP_LIMIT,
    windowMs: HOUR,
  });
  if (!ipResult.allowed) return tooManyRequests(ipResult.retryAfter);

  // Then the email. We limit by the TYPED email, whether or not an account exists,
  // so the response never reveals which emails are registered.
  if (email) {
    const emailResult = await rateLimit({
      key: `forgot:email:${email}`,
      limit: EMAIL_LIMIT,
      windowMs: HOUR,
    });
    if (!emailResult.allowed) return tooManyRequests(emailResult.retryAfter);
  }

  // ---- Normal flow (unchanged) ----
  const user = email ? await prisma.user.findUnique({ where: { email } }) : null;

  if (user) {
    const token = crypto.randomBytes(32).toString("hex");

    await prisma.$transaction([
      prisma.passwordResetToken.deleteMany({ where: { userId: user.id } }),
      prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash: hashCode(token),
          expiresAt: new Date(Date.now() + RESET_TTL_MS),
        },
      }),
    ]);

    const link = `${process.env.APP_URL}/reset-password?token=${token}`;

    after(async () => {
      try {
        await sendMail({ to: user.email, ...resetEmail({ name: user.name, link }) });
      } catch (err) {
        console.error("Failed to send reset email:", err);
      }
    });
  }

  return NextResponse.json({ message: "If an account exists for that email, we've sent a reset link." });
}