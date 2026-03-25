const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const mysql = require("mysql2/promise");

const app = express();
const isProd = process.env.NODE_ENV === "production";

// Security headers
app.use(helmet());

// CORS — restricted to frontend origin
const allowedOrigin = process.env.ALLOWED_ORIGIN || "http://localhost:3000";
app.use(cors({ origin: allowedOrigin }));

// Body size limit (prevent large-payload attacks)
app.use(express.json({ limit: "10kb" }));

// Rate limiting — 100 requests per 15 minutes per IP
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use("/api/", limiter);

// MySQL connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || "db",
  user: process.env.DB_USER || "taskuser",
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || "taskdb",
  waitForConnections: true,
  connectionLimit: 10,
});

// Helper: hide internal error details in production
function errorResponse(res, status, message, err) {
  console.error(err);
  res.status(status).json({ error: isProd ? message : (err.message || message) });
}

// Health check
app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", database: "connected" });
  } catch (err) {
    res.status(500).json({ status: "error", database: "disconnected" });
  }
});

// Get all tasks
app.get("/api/tasks", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM tasks ORDER BY created_at DESC"
    );
    res.json(rows);
  } catch (err) {
    errorResponse(res, 500, "Failed to retrieve tasks", err);
  }
});

// Create a task
app.post("/api/tasks", async (req, res) => {
  const { title } = req.body;
  if (!title || typeof title !== "string" || title.trim().length === 0) {
    return res.status(400).json({ error: "Title is required" });
  }
  try {
    const [result] = await pool.query(
      "INSERT INTO tasks (title) VALUES (?)",
      [title.trim()]
    );
    const [rows] = await pool.query("SELECT * FROM tasks WHERE id = ?", [
      result.insertId,
    ]);
    res.status(201).json(rows[0]);
  } catch (err) {
    errorResponse(res, 500, "Failed to create task", err);
  }
});

// Toggle task completed
app.patch("/api/tasks/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: "Invalid task ID" });
  }
  try {
    await pool.query(
      "UPDATE tasks SET completed = NOT completed WHERE id = ?",
      [id]
    );
    const [rows] = await pool.query("SELECT * FROM tasks WHERE id = ?", [id]);
    if (rows.length === 0) return res.status(404).json({ error: "Not found" });
    res.json(rows[0]);
  } catch (err) {
    errorResponse(res, 500, "Failed to update task", err);
  }
});

// Delete a task
app.delete("/api/tasks/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: "Invalid task ID" });
  }
  try {
    const [result] = await pool.query("DELETE FROM tasks WHERE id = ?", [id]);
    if (result.affectedRows === 0)
      return res.status(404).json({ error: "Not found" });
    res.json({ message: "Deleted" });
  } catch (err) {
    errorResponse(res, 500, "Failed to delete task", err);
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Backend API running on port ${PORT} [${process.env.NODE_ENV || "development"}]`);
});
