import * as fs from 'fs';
import * as path from 'path';
import { Table } from './Table';
import { Schema, Row, Condition } from './types';
import { Parser } from './Parser';

export class Database {
    tables: Map<string, Table>;
    dataPath: string;

    constructor(dataPath: string = 'data/db.json') {
        this.tables = new Map();
        this.dataPath = dataPath;
        this.load();
    }

    createTable(name: string, schema: Schema) {
        if (this.tables.has(name)) {
            throw new Error(`Table ${name} already exists`);
        }
        const table = new Table(name, schema.columns);
        this.tables.set(name, table);
        this.save();
        return `Table ${name} created.`;
    }

    getTable(name: string): Table {
        const table = this.tables.get(name);
        if (!table) throw new Error(`Table ${name} not found`);
        return table;
    }

    dropTable(name: string) {
        if (!this.tables.has(name)) throw new Error(`Table ${name} not found`);
        this.tables.delete(name);
        this.save();
        return `Table ${name} dropped.`;
    }

    save() {
        const data: any = {};
        for (const [name, table] of this.tables) {
            data[name] = {
                schema: table.schema,
                rows: table.rows
            };
        }

        // Ensure dir exists
        const dir = path.dirname(this.dataPath);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }

        fs.writeFileSync(this.dataPath, JSON.stringify(data, null, 2));
    }

    load() {
        if (!fs.existsSync(this.dataPath)) return;

        try {
            const raw = fs.readFileSync(this.dataPath, 'utf-8');
            const data = JSON.parse(raw);

            for (const name in data) {
                const tableData = data[name];
                const table = new Table(name, tableData.schema.columns);
                table.rows = tableData.rows;
                // Rebuild indexes
                table.rows.forEach(row => (table as any).updateIndexes(row));
                this.tables.set(name, table);
            }
        } catch (e) {
            console.error("Failed to load database:", e);
        }
    }

    executeQuery(query: string): any {
        const parser = new Parser();
        const command = parser.parse(query);

        switch (command.type) {
            case 'CREATE_TABLE':
                return this.createTable(command.tableName, command.payload);
            case 'INSERT': {
                const table = this.tables.get(command.tableName);
                if (!table) throw new Error(`Table ${command.tableName} not found`);

                // Map values array to object based on schema
                const valuesArr = command.payload.values;
                if (valuesArr.length !== table.schema.columns.length) {
                    throw new Error("Column count mismatch");
                }

                const rowData: any = {};
                table.schema.columns.forEach((col, idx) => {
                    rowData[col.name] = valuesArr[idx];
                });

                table.insert(rowData);
                this.save();
                return "Inserted 1 row.";
            }
            case 'SELECT': {
                const table = this.tables.get(command.tableName);
                if (!table) throw new Error(`Table ${command.tableName} not found`);

                let rows = table.select(command.payload.conditions); // Filter first (naive)

                // Handle JOIN
                if (command.payload.join) {
                    const join = command.payload.join;
                    const otherTable = this.tables.get(join.table);
                    if (!otherTable) throw new Error(`Joined table ${join.table} not found`);

                    // Nested Loop Join
                    const joinedRows: any[] = [];
                    for (const row1 of rows) {
                        for (const row2 of otherTable.rows) {
                            // E.g. users.id = posts.user_id
                            // Need to resolve values. 
                            // Simplified: Assume strictly 'col' or 'table.col' format?
                            // My parser returns "left" and "right" strings from the query.
                            // Need a helper to get value from row given "table.col" or "col".

                            const val1 = this.resolveValue(row1, join.on.left, command.tableName);
                            const val2 = this.resolveValue(row2, join.on.right, join.table);

                            if (val1 == val2) { // Loose equality
                                // Merge rows. Prefixed keys? 
                                // Simple merge: row1_col, row2_col... 
                                // Or just merge properties. API consumer usually handles conflicts.
                                // Let's implement a flat merge for simplicity in this demo.
                                joinedRows.push({ ...row1, ...row2 });
                            }
                        }
                    }
                    rows = joinedRows;
                }

                if (command.payload.columns.trim() === '*') return rows;
                const requested = command.payload.columns.split(',').map((c: string) => c.trim());
                return rows.map(r => {
                    const ret: any = {};
                    requested.forEach((c: string) => ret[c] = r[c]);
                    return ret;
                });
            }
            case 'UPDATE': {
                const table = this.tables.get(command.tableName);
                if (!table) throw new Error(`Table ${command.tableName} not found`);
                const count = table.update(command.payload.updates, command.payload.conditions);
                this.save();
                return `Updated ${count} rows.`;
            }
            case 'DELETE': {
                const table = this.tables.get(command.tableName);
                if (!table) throw new Error(`Table ${command.tableName} not found`);
                const count = table.delete(command.payload.conditions);
                this.save();
                return `Deleted ${count} rows.`;
            }
            default:
                throw new Error("Unsupported command");
        }
    }
    private resolveValue(row: Row, colRef: string, tableName: string): any {
        // colRef might be 'id' or 'users.id'
        if (colRef.includes('.')) {
            const [refTable, refCol] = colRef.split('.');
            if (refTable !== tableName) return undefined; // Not for this row
            return row[refCol];
        }
        return row[colRef];
    }
}
