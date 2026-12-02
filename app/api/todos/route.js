import { NextResponse } from "next/server";
import { todos } from "@/app/lib/db";

// GET: list all todos
export async function GET() {
  return NextResponse.json(todos);
}

// POST: create a todo
export async function POST(request) {
  const body = await request.json();

  if (!body.title) {
    return NextResponse.json({ error: "title is required" }, { status: 400 });
  }

  const newTodo = {
    id: Date.now(),
    title: body.title,
    done: false,
  };

  todos.push(newTodo);
  return NextResponse.json(newTodo, { status: 201 });
}