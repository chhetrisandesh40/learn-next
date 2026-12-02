import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getCurrentUser, destroySession } from "@/app/lib/auth";

// GET: show my name, email and role
export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Not logged in" }, { status: 401 });
  }
  return NextResponse.json(user);
}

// PATCH: update my name and/or email
export async function PATCH(request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Not logged in" }, { status: 401 });
  }

  const body = await request.json();

  // Whitelist: only these two fields can change (a user can't make themselves ADMIN)
  const data= {};
  if (body.name) data.name = body.name;
  if (body.email) data.email = body.email;

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
  }

  try {
    const updated = await prisma.user.update({
      where: { id: user.id },
      data,
      select: { id: true, name: true, email: true, role: true },
    });
    return NextResponse.json(updated);
  } catch (error) {
    // P2002 = unique constraint failed (email already taken)
    if ((error).code === "P2002") {
      return NextResponse.json({ error: "Email already in use" }, { status: 409 });
    }
    throw error;
  }
}

// DELETE: delete my own account
export async function DELETE() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Not logged in" }, { status: 401 });
  }

  await prisma.user.delete({ where: { id: user.id } });
  await destroySession();

  return NextResponse.json({ message: "Account deleted" });
}