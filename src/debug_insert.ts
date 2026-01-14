import { Database } from './core/Database';

const db = new Database('data/db.json');

try {
    // 1. Check if table exists
    try {
        db.getTable('todos');
        console.log("Table 'todos' found.");
    } catch {
        console.log("Table 'todos' not found, creating...");
        db.createTable('todos', {
            columns: [
                { name: 'id', type: 'INT', isPrimary: true },
                { name: 'task', type: 'STRING' },
                { name: 'completed', type: 'BOOLEAN' }
            ]
        });
    }

    // 2. Try Insert like Server
    const task = "Debug Task";
    const id = Math.floor(Math.random() * 100000);
    const query = `INSERT INTO todos VALUES (${id}, '${task}', false)`;

    console.log("Executing:", query);
    const res = db.executeQuery(query);
    console.log("Result:", res);

    // 3. Verify
    const rows = db.executeQuery("SELECT * FROM todos");
    console.log("Rows:", rows);

} catch (e: any) {
    console.error("DEBUG ERROR:", e.message);
}
