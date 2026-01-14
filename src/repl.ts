import * as readline from 'readline-sync'; // User has this in package.json
import { Database } from './core/Database';

const db = new Database();

console.log("Pesapal RDBMS REPL");
console.log("Type 'EXIT' to quit.");

while (true) {
    const query = readline.question('SQL> ');
    if (query.trim().toUpperCase() === 'EXIT') break;

    try {
        const start = Date.now();
        const result = db.executeQuery(query);
        const time = Date.now() - start;

        if (Array.isArray(result)) {
            console.table(result);
            console.log(`${result.length} rows in set (${time}ms)`);
        } else {
            console.log(result);
            console.log(`(${time}ms)`);
        }
    } catch (e: any) {
        console.error("Error:", e.message);
    }
}
