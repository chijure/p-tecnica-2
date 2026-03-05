import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { CapacitorSQLite, SQLiteConnection, SQLiteDBConnection } from '@capacitor-community/sqlite';
import { defineCustomElements as jeepSqlite } from 'jeep-sqlite/loader';

const DB_NAME = 'tasker_db';
const DB_VERSION = 1;

@Injectable({ providedIn: 'root' })
export class SQLiteService {
  private sqlite = new SQLiteConnection(CapacitorSQLite);
  private db?: SQLiteDBConnection;

  constructor() {
    // Enable web fallback using jeep-sqlite when running in browser (ionic serve)
    if (Capacitor.getPlatform() === 'web') {
      jeepSqlite(window);
    }
  }

  async init(): Promise<SQLiteDBConnection> {
    if (this.db) {
      return this.db;
    }
    if (Capacitor.getPlatform() === 'web') {
      // Wait for jeep-sqlite custom element and init web store
      await customElements.whenDefined('jeep-sqlite');
      await CapacitorSQLite.initWebStore();
      // wasm file is copied to /assets on postinstall
    }
    this.db = await this.sqlite.createConnection(DB_NAME, false, 'no-encryption', DB_VERSION, false);
    await this.db.open();
    await this.createTables();
    return this.db;
  }

  private async createTables(): Promise<void> {
    const statements = `
    CREATE TABLE IF NOT EXISTS tasks (
      local_id INTEGER PRIMARY KEY AUTOINCREMENT,
      server_id INTEGER,
      title TEXT NOT NULL,
      description TEXT,
      is_completed INTEGER NOT NULL DEFAULT 0,
      sync_status TEXT NOT NULL,
      deleted INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    `;
    await this.db?.execute(statements);
  }

  async getDb(): Promise<SQLiteDBConnection> {
    return this.db ?? this.init();
  }
}
