export class Table {
  name: string;
  columns: any[];
  rows: any[];

  constructor(name: string, columns: any[]) {
    this.name = name;
    this.columns = columns;
    this.rows = [];
  }

  insert(row: any) {
    this.rows.push(row);
  }

  update(predicate: (row: any) => boolean, newData: any): any[] {
    const updatedRows: any[] = [];
    for (let row of this.rows) {
      if (predicate(row)) {
        Object.assign(row, newData);
        updatedRows.push(row);
      }
    }
    return updatedRows;
  }

  delete(predicate: (row: any) => boolean): any[] {
    const deletedRows: any[] = [];
    this.rows = this.rows.filter((row) => {
      if (predicate(row)) {
        deletedRows.push(row);
        return false;
      }
      return true;
    });
    return deletedRows;
  }
}
