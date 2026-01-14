export type DataType = 'INT' | 'STRING' | 'BOOLEAN';

export interface ColumnDefinition {
  name: string;
  type: DataType;
  isPrimary?: boolean;
  isUnique?: boolean;
  isNullable?: boolean; // Default false
}

export type CellValue = string | number | boolean | null;

export interface Row {
  _id: string; // Internal ID
  [columnName: string]: CellValue;
}

export interface Schema {
  columns: ColumnDefinition[];
}

export type Operator = '=' | '!=' | '>' | '<' | '>=' | '<=';

export interface Condition {
  column: string;
  operator: Operator;
  value: CellValue;
}

export interface JoinClause {
  table: string;
  on: {
    left: string; // column in current table
    right: string; // column in joined table
  };
}
