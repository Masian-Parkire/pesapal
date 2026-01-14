export class Column {
  name: string;
  type: "string" | "number";
  primaryKey?: boolean;
  unique?: boolean;

  constructor(name: string, type: "string" | "number", primaryKey = false, unique = false) {
    this.name = name;
    this.type = type;
    this.primaryKey = primaryKey;
    this.unique = unique;
  }
}
