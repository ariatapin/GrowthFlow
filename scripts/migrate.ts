import { DatabaseSync } from 'node:sqlite'
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { dbPath, marker } from '../server/db'
export function migrate(allowNew = true) {
  if (!allowNew && !existsSync(dbPath))
    throw Error('Basis data demo belum dibuat. Jalankan npm run setup.')
  mkdirSync('.local', { recursive: true })
  const conn = new DatabaseSync(dbPath)
  try {
    conn.exec('PRAGMA busy_timeout=10000; BEGIN IMMEDIATE')
    const tables = conn.prepare("SELECT name FROM sqlite_master WHERE type='table'").all()
    if (!tables.length && allowNew) {
      conn.exec(readFileSync('prisma/migrations/001_init/migration.sql', 'utf8'))
      conn.exec(
        'CREATE TABLE GrowthFlowLocal (identity TEXT PRIMARY KEY, version INTEGER NOT NULL)',
      )
      conn.prepare('INSERT INTO GrowthFlowLocal VALUES (?,1)').run(marker)
    } else if (
      !tables.some((row) => row.name === 'GrowthFlowLocal') ||
      !conn.prepare('SELECT 1 FROM GrowthFlowLocal WHERE identity=? AND version=1').get(marker)
    ) {
      throw Error('Basis data bukan milik demo GrowthFlow. Tidak ada data diubah.')
    }
    conn.exec('COMMIT')
  } finally {
    conn.close()
  }
}
