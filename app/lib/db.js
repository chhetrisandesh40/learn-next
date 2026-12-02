// Data lives in memory (resets when the server restarts)
const globalForDb = globalThis;

if (!globalForDb.todos) {
  globalForDb.todos = [
    { id: 1, title: "Learn Next.js", done: false },
    { id: 2, title: "Build an API", done: false },
  ];
}

export const todos = globalForDb.todos;