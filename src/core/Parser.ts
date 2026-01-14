import { Condition, Operator, CellValue, DataType } from './types';

export type CommandType = 'CREATE_TABLE' | 'INSERT' | 'SELECT' | 'UPDATE' | 'DELETE';

export interface Command {
    type: CommandType;
    tableName: string;
    payload?: any;
}

export class Parser {

    parse(query: string): Command {
        const q = query.trim();
        if (q.match(/^CREATE TABLE/i)) return this.parseCreateTable(q);
        if (q.match(/^INSERT INTO/i)) return this.parseInsert(q);
        if (q.match(/^SELECT/i)) return this.parseSelect(q);
        if (q.match(/^UPDATE/i)) return this.parseUpdate(q);
        if (q.match(/^DELETE FROM/i)) return this.parseDelete(q);

        throw new Error(`Unknown command: ${q}`);
    }

    private parseCreateTable(q: string): Command {
        // CREATE TABLE users (id INT PRIMARY_KEY, name STRING, age INT)
        const match = q.match(/CREATE TABLE\s+(\w+)\s*\((.+)\)/i);
        if (!match) throw new Error("Invalid CREATE TABLE syntax");

        const tableName = match[1];
        const columnsStr = match[2];

        const columns = columnsStr.split(',').map(s => {
            const parts = s.trim().split(/\s+/);
            const name = parts[0];
            const type = parts[1].toUpperCase() as DataType;
            const constraints = parts.slice(2).map(c => c.toUpperCase());

            return {
                name,
                type,
                isPrimary: constraints.includes('PRIMARY_KEY') || constraints.includes('PRIMARY'),
                isUnique: constraints.includes('UNIQUE'),
                isNullable: constraints.includes('NULL') // Simple check
            };
        });

        return {
            type: 'CREATE_TABLE',
            tableName,
            payload: { columns }
        };
    }

    private parseInsert(q: string): Command {
        // INSERT INTO users VALUES (1, 'Alice', 30)
        // Simple parser: Assumes order matches schema. 
        // Handling (col1, col2) syntax is harder, let's stick to basic VALUES (...)
        const match = q.match(/INSERT INTO\s+(\w+)\s+VALUES\s*\((.+)\)/i);
        if (!match) throw new Error("Invalid INSERT syntax");

        const tableName = match[1];
        const valuesStr = match[2];

        // Split by comma, respecting quotes is hard with split.
        // Let's do a simple regex or JSON parse hack if compatible, but standard SQL uses single quotes.
        // Hack: Replace ' with " and use JSON.parse for arrays if possible? No.
        // Custom split:
        const values = this.parseValueList(valuesStr);

        return {
            type: 'INSERT',
            tableName,
            payload: { values }
        };
    }

    private parseSelect(q: string): Command {
        // SELECT * FROM users WHERE col=val
        const match = q.match(/SELECT\s+(.+)\s+FROM\s+(\w+)(?:\s+WHERE\s+(.+))?/i);
        if (!match) throw new Error("Invalid SELECT syntax");

        const columns = match[1].trim(); // '*' or 'col1, col2'
        const tableName = match[2];
        const whereClause = match[3];

        let conditions: Condition[] = [];
        if (whereClause) {
            conditions = this.parseConditions(whereClause);
        }

        return {
            type: 'SELECT',
            tableName,
            payload: { columns, conditions }
        };
    }

    private parseUpdate(q: string): Command {
        // UPDATE users SET age=31 WHERE name='Alice'
        const match = q.match(/UPDATE\s+(\w+)\s+SET\s+(.+?)(?:\s+WHERE\s+(.+))?$/i);
        if (!match) throw new Error("Invalid UPDATE syntax");

        const tableName = match[1];
        const setClause = match[2];
        const whereClause = match[3];

        // Parse SET: col=val, col2=val2
        const updates: Record<string, CellValue> = {};
        setClause.split(',').forEach(part => {
            const [col, val] = part.split('=').map(s => s.trim());
            updates[col] = this.parseValue(val);
        });

        let conditions: Condition[] = [];
        if (whereClause) conditions = this.parseConditions(whereClause);

        return { type: 'UPDATE', tableName, payload: { updates, conditions } };
    }

    private parseDelete(q: string): Command {
        // DELETE FROM users WHERE id=1
        const match = q.match(/DELETE FROM\s+(\w+)(?:\s+WHERE\s+(.+))?/i);
        if (!match) throw new Error("Invalid DELETE syntax");

        const tableName = match[1];
        const whereClause = match[2];

        let conditions: Condition[] = [];
        if (whereClause) conditions = this.parseConditions(whereClause);

        return { type: 'DELETE', tableName, payload: { conditions } };
    }

    private parseConditions(where: string): Condition[] {
        // Simple parser: only support AND for now, or single condition.
        // Split by AND
        return where.split(/\s+AND\s+/i).map(condStr => {
            // col op val
            const parts = condStr.trim().match(/^(\w+)\s*(=|!=|>|<|>=|<=)\s*(.+)$/);
            if (!parts) throw new Error(`Invalid condition: ${condStr}`);
            return {
                column: parts[1],
                operator: parts[2] as Operator,
                value: this.parseValue(parts[3])
            };
        });
    }

    private parseValueList(str: string): CellValue[] {
        // Very naive csv splitter
        return str.split(',').map(s => this.parseValue(s.trim()));
    }

    private parseValue(str: string): CellValue {
        if (str.startsWith("'") && str.endsWith("'")) return str.slice(1, -1);
        if (str.toLowerCase() === 'true') return true;
        if (str.toLowerCase() === 'false') return false;
        if (str.toLowerCase() === 'null') return null;
        if (!isNaN(Number(str))) return Number(str);
        return str; // Fallback or Error?
    }
}
