import readline from "readline";
import { Database } from "../db/Database";
import { Column } from "../db/Column";


// Initialize database
const db = new Database();

// REPL setup
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  prompt: "pesadb> ",
});

console.log("Welcome to Pesapal Mini-DB REPL");
console.log("Type SQL-like commands: CREATE TABLE, INSERT, SELECT, UPDATE, DELETE or EXIT");

rl.prompt();

rl.on("line", (line) => {
  const command = line.trim();

  try {
    if (command.toUpperCase() === "EXIT") {
      rl.close();
      return;
    }

    // CREATE TABLE
    if (command.toUpperCase().startsWith("CREATE TABLE")) {
      const matches = command.match(/CREATE TABLE (\w+) \((.+)\)/i);
      if (!matches) throw new Error("Invalid CREATE TABLE syntax");
      const tableName = matches[1];
      const columnsDef = matches[2].split(",").map((c) => c.trim());
      const columns = columnsDef.map((def) => {
        const parts = def.split(" ");
        return new Column(
          parts[0],
          parts[1].toLowerCase() === "number" ? "number" : "string",
          parts.includes("PRIMARY"),
          parts.includes("UNIQUE")
        );
      });
      db.createTable(tableName, columns);
      console.log(`Table ${tableName} created.`);
      rl.prompt();
      return;
    }

    // INSERT
    if (command.toUpperCase().startsWith("INSERT")) {
      const matches = command.match(/INSERT INTO (\w+) \((.+)\) VALUES \((.+)\)/i);
      if (!matches) throw new Error("Invalid INSERT syntax");
      const tableName = matches[1];
      const columns = matches[2].split(",").map((c) => c.trim());
      const values = matches[3].split(",").map((v) => v.trim().replace(/^'|'$/g, ""));
      const row: any = {};
      columns.forEach((col, i) => {
        row[col] = isNaN(Number(values[i])) ? values[i] : Number(values[i]);
      });
      db.getTable(tableName).insert(row);
      console.log("Row inserted.");
      rl.prompt();
      return;
    }

    // SELECT
    if (command.toUpperCase().startsWith("SELECT")) {
      const matches = command.match(/SELECT \* FROM (\w+)/i);
      if (!matches) throw new Error("Invalid SELECT syntax");
      const tableName = matches[1];
      const table = db.getTable(tableName);
      console.log(table.rows);
      rl.prompt();
      return;
    }

    // UPDATE
    if (command.toUpperCase().startsWith("UPDATE")) {
      const matches = command.match(/UPDATE (\w+) SET (.+) WHERE (.+)/i);
      if (!matches) throw new Error("Invalid UPDATE syntax");
      const tableName = matches[1];
      const setPart = matches[2];
      const wherePart = matches[3];

      const setMatches = setPart.match(/(\w+) = '?(.*?)'?$/);
      if (!setMatches) throw new Error("Invalid SET syntax");
      const setColumn = setMatches[1];
      const setValue = isNaN(Number(setMatches[2])) ? setMatches[2] : Number(setMatches[2]);

      const whereMatches = wherePart.match(/(\w+) = (.+)/);
      if (!whereMatches) throw new Error("Invalid WHERE syntax");
      const whereColumn = whereMatches[1];
      const whereValue = isNaN(Number(whereMatches[2])) ? whereMatches[2].replace(/^'|'$/g, "") : Number(whereMatches[2]);

      const updated = db.getTable(tableName).update(
        (row: any) => row[whereColumn] === whereValue,
        (row: any) => {
          row[setColumn] = setValue;
        }
      );

      console.log(`${updated} row(s) updated.`);
      rl.prompt();
      return;
    }

    // DELETE
    if (command.toUpperCase().startsWith("DELETE")) {
      const matches = command.match(/DELETE FROM (\w+) WHERE (.+)/i);
      if (!matches) throw new Error("Invalid DELETE syntax");
      const tableName = matches[1];
      const wherePart = matches[2];

      const whereMatches = wherePart.match(/(\w+) = (.+)/);
      if (!whereMatches) throw new Error("Invalid WHERE syntax");
      const whereColumn = whereMatches[1];
      const whereValue = isNaN(Number(whereMatches[2])) ? whereMatches[2].replace(/^'|'$/g, "") : Number(whereMatches[2]);

      const deleted = db.getTable(tableName).delete((row: any) => row[whereColumn] === whereValue);
      console.log(`${deleted} row(s) deleted.`);
      rl.prompt();
      return;
    }

    console.log("Unsupported command. Only CREATE TABLE, INSERT, SELECT, UPDATE, DELETE, EXIT supported.");
  } catch (err: any) {
    console.log("Error:", err.message);
    rl.prompt();
  }
}).on("close", () => {
  console.log("Goodbye!");
  process.exit(0);
});
