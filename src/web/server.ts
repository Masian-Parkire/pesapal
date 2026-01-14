import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import * as path from 'path';
import { Database } from '../core/Database';

const app = express();
const port = 3000;
const db = new Database('data/db.json');

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(process.cwd(), 'public')));

app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Initialize DB with a todos table if not exists
try {
  db.createTable('todos', {
    columns: [
      { name: 'id', type: 'INT', isPrimary: true }, // We'll use random INTs or generic
      { name: 'task', type: 'STRING' },
      { name: 'completed', type: 'BOOLEAN' }
    ]
  });
  console.log("Initialized 'todos' table.");
} catch (e) {
  // Ignore if exists
}

// API Routes

// List Todos
app.get('/api/todos', (req, res) => {
  try {
    const result = db.executeQuery("SELECT * FROM todos");
    res.json(result);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// Add Todo
// Add Todo
app.post('/api/todos', (req, res) => {
  try {
    const { task } = req.body;
    console.log("Adding task:", task);
    // Simple generic ID generation for demo
    const id = Math.floor(Math.random() * 100000);
    // Note: boolean in SQL might need exact parser match, my parser handled 'true'/'false' strings or booleans
    const query = `INSERT INTO todos VALUES (${id}, '${task}', false)`;
    console.log("Query:", query);
    db.executeQuery(query);
    console.log("Insert success");
    res.json({ success: true, id });
  } catch (e: any) {
    console.error("Insert error:", e.message);
    res.status(500).json({ error: e.message });
  }
});

// Toggle Complete (Update)
app.post('/api/todos/:id/toggle', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const current = db.executeQuery(`SELECT * FROM todos WHERE id=${id}`);
    if (current.length === 0) return res.status(404).json({ error: "Not found" });

    const newVal = !current[0].completed;
    db.executeQuery(`UPDATE todos SET completed=${newVal} WHERE id=${id}`);
    res.json({ success: true });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// Delete Todo
app.delete('/api/todos/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    db.executeQuery(`DELETE FROM todos WHERE id=${id}`);
    res.json({ success: true });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// Direct SQL Endpoint for fun/debug
app.post('/api/sql', (req, res) => {
  try {
    const { query } = req.body;
    const result = db.executeQuery(query);
    res.json({ result });
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

app.get('/api/schema', (req, res) => {
  try {
    const schema: any = {};
    for (const [name, table] of db.tables) {
      schema[name] = table.schema;
    }
    res.json(schema);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

app.listen(port, () => {
  console.log(`Web App running at http://localhost:${port}`);
});
