/** Everything the panel saves (migrations/0001_revisions.sql). Rows are only added. */

/** The part of Cloudflare's D1 used here. */
interface Statement {
  bind(...values: (string | number | null)[]): Statement
  all<T>(): Promise<{ results: T[] }>
  first<T>(): Promise<T | null>
  run(): Promise<{ meta: { changes: number } }>
}
export interface Database {
  prepare(sql: string): Statement
}

export interface Current {
  version: number
  value: unknown
}

export async function latest(db: Database): Promise<Record<string, Current>> {
  const { results } = await db
    .prepare(
      `SELECT section, version, value FROM revisions AS r
       WHERE version = (SELECT MAX(version) FROM revisions WHERE section = r.section)`,
    )
    .all<{ section: string; version: number; value: string }>()
  return Object.fromEntries(results.map((r) => [r.section, { version: r.version, value: JSON.parse(r.value) as unknown }]))
}

export async function revision(db: Database, section: string, version: number): Promise<unknown> {
  const row = await db
    .prepare('SELECT value FROM revisions WHERE section = ? AND version = ?')
    .bind(section, version)
    .first<{ value: string }>()
  return row ? (JSON.parse(row.value) as unknown) : null
}

interface Save {
  section: string
  /** The version the editor was looking at; 0 when nothing was saved yet. */
  base: number
  value: unknown
  by: string
  restoredFrom?: number
}

/** The new version, or null when someone else saved in the meantime. One statement, so two saves can't mix. */
export async function save(db: Database, { section, base, value, by, restoredFrom }: Save): Promise<number | null> {
  const { meta } = await db
    .prepare(
      `INSERT INTO revisions (section, version, value, saved_at, saved_by, restored_from)
       SELECT ?1, ?2 + 1, ?3, ?4, ?5, ?6
       WHERE (SELECT COALESCE(MAX(version), 0) FROM revisions WHERE section = ?1) = ?2`,
    )
    .bind(section, base, JSON.stringify(value), new Date().toISOString(), by, restoredFrom ?? null)
    .run()
  return meta.changes ? base + 1 : null
}

export interface HistoryItem {
  version: number
  at: string
  by: string
  restoredFrom: number | null
  value: unknown
}

/** Newest first. */
export async function history(db: Database, section: string): Promise<HistoryItem[]> {
  const { results } = await db
    .prepare(
      `SELECT version, saved_at AS at, saved_by AS "by", restored_from AS restoredFrom, value
       FROM revisions WHERE section = ? ORDER BY version DESC LIMIT 50`,
    )
    .bind(section)
    .all<HistoryItem & { value: string }>()
  return results.map((r) => ({ ...r, value: JSON.parse(r.value) as unknown }))
}
