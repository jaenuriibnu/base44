import { db } from "./db.js";

/** Aturan kebun. Semua angka umur dalam jam. */
export const BASE_LIFE_HOURS = 30;
export const WATER_BONUS_HOURS = 6;
export const COMPOST_COST = 2;
export const COMPOST_BONUS_HOURS = 14;
export const MAX_COMPOST_YIELD = 5;

const aliveQuery = db.prepare(
  "SELECT id, life_remaining_hours, last_tick_at, water_count FROM ideas WHERE status = 'alive'"
);
const wiltStmt = db.prepare(
  `UPDATE ideas
      SET status = 'dead', life_remaining_hours = 0, died_at = ?, last_tick_at = ?, compost_yield = ?
    WHERE id = ?`
);
const growStmt = db.prepare(
  "UPDATE ideas SET life_remaining_hours = ?, last_tick_at = ? WHERE id = ?"
);

/**
 * Menyusutkan umur setiap ide yang masih hidup berdasarkan waktu nyata
 * yang sudah berjalan sejak tick terakhir. Ide yang umurnya habis mati
 * dan meninggalkan kompos.
 */
export function settleIdeas() {
  const now = Date.now();
  const rows = aliveQuery.all();
  if (rows.length === 0) return;

  db.transaction(() => {
    for (const row of rows) {
      const elapsedHours = (now - row.last_tick_at) / 3600000;
      if (elapsedHours < 0.0005) continue;

      const left = row.life_remaining_hours - elapsedHours;
      if (left <= 0) {
        const yielded = Math.min(
          MAX_COMPOST_YIELD,
          1 + Math.floor(row.water_count / 2)
        );
        wiltStmt.run(now, now, yielded, row.id);
      } else {
        growStmt.run(left, now, row.id);
      }
    }
  })();
}

/** Kompos adalah milik bersama: hasil semua kematian dikurangi yang sudah dipakai. */
export function compostPool() {
  const gained = db
    .prepare("SELECT COALESCE(SUM(compost_yield), 0) AS n FROM ideas WHERE status = 'dead'")
    .get().n;
  const spent = db
    .prepare("SELECT COALESCE(SUM(compost_used), 0) AS n FROM ideas")
    .get().n;
  return Math.max(0, gained - spent);
}
