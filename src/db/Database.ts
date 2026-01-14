import { Table } from "./Table";

export class Database {
  tables: Map<string, Table>;

  constructor() {
    this.tables = new Map();
  }

  createTable(name: string, columns: any[]) {
    if (this.tables.has(name)) {
      throw new Error(`Table ${name} already exists`);
    }
    const table = new Table(name, columns);
    this.tables.set(name, table);
    return table;
  }

  getTable(name: string) {
    const table = this.tables.get(name);
    if (!table) throw new Error(`Table ${name} does not exist`);
    return table;
  }

  listTables(): string[] {
    return Array.from(this.tables.keys());
  }
}
