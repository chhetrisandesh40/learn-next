import { NextResponse } from "next/server";
import { todos } from "@/app/lib/db";
function findIndex(id) {
  return todos.findIndex((t) => t.id === Number(id));
}

// GET: one todo
export async function GET(request, { params }) {
  const { id } = await params;
  const index = findIndex(id);

  if (index === -1) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json(todos[index]);
}

// PATCH: update part of a todo
export async function PATCH(request, { params }) {
  const { id } = await params;
  const index = findIndex(id);

  if (index === -1) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = await request.json();
  todos[index] = { ...todos[index], ...body };
  return NextResponse.json(todos[index]);
}

// DELETE: remove a todo
export async function DELETE(request, { params }) {
  const { id } = await params;
  const index = findIndex(id);

  if (index === -1) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const [removed] = todos.splice(index, 1);
  return NextResponse.json({ message: "Deleted", todo: removed });
}