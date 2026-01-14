# Pesapal RDBMS Challenge '26

This is a custom Relational Database Management System (RDBMS) implementation in TypeScript, featuring:
- Typed Tables (INT, STRING, BOOLEAN)
- CRUD Operations (INSERT, SELECT, UPDATE, DELETE)
- Constraint Enforcement (Primary Key, Unique)
- Hash-based Indexing
- Persistence to JSON
- Interactive REPL
- Web Application Demo (Todo List)

## Installation

```bash
npm install
```

## Running the REPL

Interact with the RDBMS via the CLI:

```bash
npx ts-node src/repl.ts
```

Commands:
```sql
CREATE TABLE users (id INT PRIMARY, name STRING, age INT)
INSERT INTO users VALUES (1, 'Alice', 25)
SELECT * FROM users
UPDATE users SET age=26 WHERE name='Alice'
DELETE FROM users WHERE id=1
EXIT
```

## Running the Web Demo

Launch the Todo App backed by the RDBMS:

```bash
npx ts-node src/web/server.ts
```
Then visit `http://localhost:3000` in your browser.

## Architecture

- **Core**: `src/core/` (Table, Database, Parser)
- **Interface**: `src/repl.ts`
- **Web Backend**: `src/web/server.ts`
- **Web Frontend**: `public/index.html`
