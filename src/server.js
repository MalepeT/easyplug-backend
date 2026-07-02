import express from "express";
import cors from "cors";
import { getDb } from "./db.js";
import { createTodoSchema, updateTodoSchema } from "./validation.js";

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

function parseTodoId(idValue) {
  const id = Number(idValue);
  if (!Number.isInteger(id) || id <= 0) {
    return null;
  }
  return id;
}

function mapTodo(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    completed: Boolean(row.completed),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

app.get("/api/todos", async (_req, res) => {
  try {
    const db = await getDb();
    const rows = await db.all("SELECT * FROM todos ORDER BY id DESC");
    return res.json(rows.map(mapTodo));
  } catch {
    return res.status(500).json({ message: "Failed to fetch todos" });
  }
});

app.get("/api/todos/:id", async (req, res) => {
  const todoId = parseTodoId(req.params.id);
  if (!todoId) {
    return res.status(400).json({ message: "Invalid todo id" });
  }

  try {
    const db = await getDb();
    const row = await db.get("SELECT * FROM todos WHERE id = ?", todoId);

    if (!row) {
      return res.status(404).json({ message: "Todo not found" });
    }

    return res.json(mapTodo(row));
  } catch {
    return res.status(500).json({ message: "Failed to fetch todo" });
  }
});

app.post("/api/todos", async (req, res) => {
  try {
    const payload = await createTodoSchema.validate(req.body, { abortEarly: false });
    const db = await getDb();

    const result = await db.run(
      "INSERT INTO todos (title, description) VALUES (?, ?)",
      payload.title,
      payload.description ?? ""
    );

    const created = await db.get("SELECT * FROM todos WHERE id = ?", result.lastID);
    return res.status(201).json(mapTodo(created));
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: "Validation failed",
        errors: error.errors,
      });
    }

    return res.status(500).json({ message: "Failed to create todo" });
  }
});

app.patch("/api/todos/:id", async (req, res) => {
  const todoId = parseTodoId(req.params.id);
  if (!todoId) {
    return res.status(400).json({ message: "Invalid todo id" });
  }

  try {
    const payload = await updateTodoSchema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });
    const db = await getDb();
    const existing = await db.get("SELECT * FROM todos WHERE id = ?", todoId);

    if (!existing) {
      return res.status(404).json({ message: "Todo not found" });
    }

    const nextTitle = payload.title ?? existing.title;
    const nextDescription = payload.description ?? existing.description;
    const nextCompleted = payload.completed ?? Boolean(existing.completed);

    await db.run(
      "UPDATE todos SET title = ?, description = ?, completed = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
      nextTitle,
      nextDescription,
      Number(nextCompleted),
      todoId
    );

    const updated = await db.get("SELECT * FROM todos WHERE id = ?", todoId);
    return res.json(mapTodo(updated));
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: "Validation failed",
        errors: error.errors,
      });
    }

    return res.status(500).json({ message: "Failed to update todo" });
  }
});

app.delete("/api/todos/:id", async (req, res) => {
  const todoId = parseTodoId(req.params.id);
  if (!todoId) {
    return res.status(400).json({ message: "Invalid todo id" });
  }

  try {
    const db = await getDb();
    const existing = await db.get("SELECT * FROM todos WHERE id = ?", todoId);

    if (!existing) {
      return res.status(404).json({ message: "Todo not found" });
    }

    await db.run("DELETE FROM todos WHERE id = ?", todoId);
    return res.status(200).json({ message: "Todo deleted successfully" });
  } catch {
    return res.status(500).json({ message: "Failed to delete todo" });
  }
});

app.use((_req, res) => {
  res.status(404).json({ message: "Route not found" });
});

app.listen(PORT, () => {
  console.log(`Backend API running on http://localhost:${PORT}`);
});
