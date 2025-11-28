import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function initDB() {
  const dbPath = path.join(__dirname, "meubanco.db");
  
  // abre o banco
  const db = new Database(dbPath, {
    verbose: console.log, // loga as queries (opcional)
  });

  return db;
}
