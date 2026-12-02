import crypto from "crypto";
import { prisma } from "./prisma";
import { sendMail } from "./mail";
import { otpEmail } from "./emailTemplates";

export const OTP_TTL_MS = 10 * 60 * 1000;       // code valid for 10 minutes
export const RESEND_COOLDOWN_MS = 60 * 1000;    // 1 minute between emails
export const MAX_ATTEMPTS = 5;

// One-way hash, so a leaked database does not leak live codes or tokens
export function hashCode(value) {
  return crypto.createHmac("sha256", process.env.JWT_SECRET).update(String(value)).digest("hex");
}

export function safeEqual(a, b) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

// Create a fresh code, save its hash, email it. Respects the resend cooldown.
export async function sendVerificationOtp(user) {
  const existing = await prisma.emailOtp.findUnique({ where: { userId: user.id } });

  if (existing && Date.now() - existing.lastSentAt.getTime() < RESEND_COOLDOWN_MS) {
    return { sent: false };
  }

  const code = String(crypto.randomInt(100000, 1000000)); // cryptographically random 6 digits
  const data = {
    codeHash: hashCode(code),
    attempts: 0,
    expiresAt: new Date(Date.now() + OTP_TTL_MS),
    lastSentAt: new Date(),
  };

  await prisma.emailOtp.upsert({
    where: { userId: user.id },
    update: data,
    create: { userId: user.id, ...data },
  });

  await sendMail({ to: user.email, ...otpEmail({ name: user.name, code }) });
  return { sent: true };
}