import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { authorize } from "@/app/lib/auth";
const ROLES = ["USER", "SELLER", "ADMIN"];

// PATCH: change a user's role
export async function PATCH(request, { params }) {
  const { user: admin, error } = await authorize("ADMIN");
  if (error) return error;

  const { id } = await params;
  const { role } = await request.json();

  if (!ROLES.includes(role)) {
    return NextResponse.json({ error: "Invalid role" }, { status: 400 });
  }
  if (Number(id) === admin.id) {
    return NextResponse.json({ error: "You can't change your own role" }, { status: 400 });
  }

  try {
    const updated = await prisma.user.update({
      where: { id: Number(id) },
      data: { role },
      select: { id: true, name: true, email: true, role: true },
    });
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }
}

// DELETE: remove a user
export async function DELETE(request, { params }) {
  const { user: admin, error } = await authorize("ADMIN");
  if (error) return error;

  const { id } = await params;

  if (Number(id) === admin.id) {
    return NextResponse.json({ error: "Use your profile page to delete your own account" }, { status: 400 });
  }

  try {
    await prisma.user.delete({ where: { id: Number(id) } });
    return NextResponse.json({ message: "User deleted" });
  } catch {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }
}