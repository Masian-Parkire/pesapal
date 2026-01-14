import { Database } from './core/Database';
import { Parser } from './core/Parser';

const db = new Database('data/test_join.json');

try {
    // 1. Setup Data
    try { db.dropTable('users'); } catch { }
    try { db.dropTable('posts'); } catch { }

    db.executeQuery("CREATE TABLE users (id INT PRIMARY, name STRING)");
    db.executeQuery("CREATE TABLE posts (id INT PRIMARY, user_id INT, title STRING)");

    console.log("Tables created.");

    db.executeQuery("INSERT INTO users VALUES (1, 'Alice')");
    db.executeQuery("INSERT INTO users VALUES (2, 'Bob')");

    db.executeQuery("INSERT INTO posts VALUES (101, 1, 'Alice First Post')");
    db.executeQuery("INSERT INTO posts VALUES (102, 1, 'Alice Second Post')");
    db.executeQuery("INSERT INTO posts VALUES (103, 2, 'Bob Post')");

    console.log("Data inserted.");

    // 2. Perform Join
    console.log("\n--- EXECUTING JOIN ---");
    const query = "SELECT * FROM users JOIN posts ON users.id = posts.user_id";
    console.log(`Query: ${query}`);

    const results = db.executeQuery(query);
    console.table(results);

} catch (e: any) {
    console.error(e);
}
