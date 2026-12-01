import express from "express";
import cors from "cors";

const app = express();
const PORT = 5000;
app.use(cors());
app.use(express.json());

// Sample in-memory data. Tasks reset when the server restarts.
let nextId = 4;
let todos = [
  { id: 1, title: "Welcome! Add your first task", completed: false },
  { id: 2, title: "Try completing a task", completed: false },
  { id: 3, title: "Explore the task filters", completed: true }
];

app.get("/api/todos", (_req, res) => res.json(todos));

app.post("/api/todos", (req, res) => {
  const title = typeof req.body.title === "string" ? req.body.title.trim() : "";
  if (!title) return res.status(400).json({ error: "Task title is required." });
  const todo = { id: nextId++, title, completed: false };
  todos.unshift(todo);
  res.status(201).json(todo);
});

app.patch("/api/todos/:id", (req, res) => {
  const todo = todos.find(item => item.id === Number(req.params.id));
  if (!todo) return res.status(404).json({ error: "Task not found." });
  if (typeof req.body.completed === "boolean") todo.completed = req.body.completed;
  res.json(todo);
});

app.delete("/api/todos/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!todos.some(item => item.id === id)) return res.status(404).json({ error: "Task not found." });
  todos = todos.filter(item => item.id !== id);
  res.status(204).end();
});

//app.listen(PORT, () => console.log(`Backend running at http://localhost:${PORT}`));
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Backend running on port ${PORT}`);
});
