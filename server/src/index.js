import express from "express";
import cookieParser from "cookie-parser";
import { db } from "./db.js";
import {
  settleIdeas,
  compostPool,
  BASE_LIFE_HOURS,
  WATER_BONUS_HOURS,
  COMPOST_COST,
  COMPOST_BONUS_HOURS,
  MAX_COMPOST_YIELD,
} from "./decay.js";
import {
  attachUser,
  requireUser,
  hashPassword,
  verifyPassword,
  createSession,
  setSessionCookie,
  clearSession,
  publicUser,
} from "./auth.js";
import { serializeIdea, serializeNote } from "./serialize.js";
import { seedIfEmpty } from "./seed.js";

seedIfEmpty();
settleIdeas();

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "64kb" }));
app.use(cookieParser());

const api = express.Router();

// Setiap permintaan menagih waktu yang sudah lewat, supaya umur ide selalu jujur.
api.use((_req, _res, next) => {
  settleIdeas();
  next();
});
api.use(attachUser);

const IDEA_SELECT = `
  SELECT i.*, u.name AS planter_name, u.avatar_hue AS planter_hue,
         (SELECT 1 FROM waterings w WHERE w.idea_id = i.id AND w.user_id = @me) AS watered_by_me
    FROM ideas i
    JOIN users u ON u.id = i.user_id
`;

const NOTE_SELECT = `
  SELECT n.id, n.body, n.created_at,
         u.id AS author_id, u.name AS author_name, u.avatar_hue AS author_hue
    FROM notes n
    JOIN users u ON u.id = n.user_id
`;

api.get("/health", (_req, res) => res.json({ ok: true }));

/* akun -------------------------------------------------------------------- */

api.get("/me", (req, res) => res.json({ user: req.user || null }));

api.post("/auth/register", (req, res) => {
  const name = String(req.body?.name || "").trim();
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = String(req.body?.password || "");

  if (name.length < 2) return res.status(400).json({ error: "Nama minimal 2 huruf." });
  if (name.length > 60) return res.status(400).json({ error: "Nama terlalu panjang." });
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))
    return res.status(400).json({ error: "Alamat email belum benar." });
  if (password.length < 6)
    return res.status(400).json({ error: "Kata sandi minimal 6 karakter." });
  if (db.prepare("SELECT 1 FROM users WHERE email = ?").get(email))
    return res.status(409).json({ error: "Email ini sudah terdaftar." });

  const hue = Math.floor(Math.random() * 360);
  const info = db
    .prepare(
      `INSERT INTO users (email, name, password_hash, bio, avatar_hue, created_at)
       VALUES (?, ?, ?, '', ?, ?)`
    )
    .run(email, name, hashPassword(password), hue, Date.now());

  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(info.lastInsertRowid);
  setSessionCookie(res, createSession(user.id));
  res.status(201).json({ user: publicUser(user) });
});

api.post("/auth/login", (req, res) => {
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = String(req.body?.password || "");

  const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
  if (!user || !verifyPassword(password, user.password_hash))
    return res.status(401).json({ error: "Email atau kata sandi tidak cocok." });

  setSessionCookie(res, createSession(user.id));
  res.json({ user: publicUser(user) });
});

api.post("/auth/logout", (req, res) => {
  clearSession(req, res);
  res.json({ ok: true });
});

/* kebun ------------------------------------------------------------------- */

api.get("/garden", (_req, res) => {
  const aliveCount = db.prepare("SELECT COUNT(*) AS n FROM ideas WHERE status = 'alive'").get().n;
  const deadCount = db.prepare("SELECT COUNT(*) AS n FROM ideas WHERE status = 'dead'").get().n;
  const wateringCount = db.prepare("SELECT COUNT(*) AS n FROM waterings").get().n;
  const planterCount = db.prepare("SELECT COUNT(*) AS n FROM users").get().n;

  const topWaterers = db
    .prepare(
      `SELECT u.id, u.name, u.avatar_hue AS avatarHue, COUNT(*) AS count
         FROM waterings w
         JOIN users u ON u.id = w.user_id
        GROUP BY w.user_id
        ORDER BY count DESC, u.name ASC
        LIMIT 3`
    )
    .all();

  const recentDeaths = db
    .prepare(
      `SELECT id, title, died_at AS diedAt, compost_yield AS compostYield
         FROM ideas
        WHERE status = 'dead'
        ORDER BY died_at DESC
        LIMIT 4`
    )
    .all();

  res.json({
    compost: compostPool(),
    aliveCount,
    deadCount,
    wateringCount,
    planterCount,
    topWaterers,
    recentDeaths,
    rules: {
      baseLifeHours: BASE_LIFE_HOURS,
      waterBonusHours: WATER_BONUS_HOURS,
      compostCost: COMPOST_COST,
      compostBonusHours: COMPOST_BONUS_HOURS,
      maxCompostYield: MAX_COMPOST_YIELD,
    },
  });
});

/* ide --------------------------------------------------------------------- */

api.get("/ideas", (req, res) => {
  const sort = String(req.query.sort || "urgent");
  let order = "i.life_remaining_hours / i.life_total_hours ASC";
  if (sort === "new") order = "i.planted_at DESC";
  if (sort === "watered") order = "i.water_count DESC, i.planted_at DESC";

  const rows = db
    .prepare(`${IDEA_SELECT} WHERE i.status = 'alive' ORDER BY ${order} LIMIT 60`)
    .all({ me: req.user?.id ?? 0 });

  res.json({ ideas: rows.map(serializeIdea) });
});

api.get("/graveyard", (req, res) => {
  const rows = db
    .prepare(`${IDEA_SELECT} WHERE i.status = 'dead' ORDER BY i.died_at DESC LIMIT 60`)
    .all({ me: req.user?.id ?? 0 });
  res.json({ ideas: rows.map(serializeIdea) });
});

api.get("/ideas/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(404).json({ error: "Ide tidak ditemukan." });

  const row = db
    .prepare(`${IDEA_SELECT} WHERE i.id = @id`)
    .get({ me: req.user?.id ?? 0, id });
  if (!row) return res.status(404).json({ error: "Ide tidak ditemukan." });

  const notes = db
    .prepare(`${NOTE_SELECT} WHERE n.idea_id = ? ORDER BY n.created_at ASC`)
    .all(id);

  res.json({
    idea: serializeIdea(row),
    notes: notes.map(serializeNote),
    wateredByMe: Boolean(row.watered_by_me),
  });
});

api.post("/ideas", requireUser, (req, res) => {
  const title = String(req.body?.title || "").trim();
  const body = String(req.body?.body || "").trim();

  if (title.length < 4) return res.status(400).json({ error: "Judul minimal 4 huruf." });
  if (title.length > 90) return res.status(400).json({ error: "Judul maksimal 90 huruf." });
  if (body.length < 10)
    return res
      .status(400)
      .json({ error: "Ceritakan idenya sedikit lebih panjang (minimal 10 huruf)." });
  if (body.length > 900) return res.status(400).json({ error: "Ide maksimal 900 huruf." });

  const useCompost = req.body?.useCompost === true;
  if (useCompost && compostPool() < COMPOST_COST)
    return res.status(409).json({ error: "Kompos di kebun belum cukup untuk dipakai." });

  const now = Date.now();
  const total = BASE_LIFE_HOURS + (useCompost ? COMPOST_BONUS_HOURS : 0);

  const info = db
    .prepare(
      `INSERT INTO ideas
        (user_id, title, body, life_total_hours, life_remaining_hours, status,
         water_count, compost_used, compost_yield, planted_at, last_tick_at)
       VALUES (?, ?, ?, ?, ?, 'alive', 0, ?, 0, ?, ?)`
    )
    .run(req.user.id, title, body, total, total, useCompost ? COMPOST_COST : 0, now, now);

  const row = db
    .prepare(`${IDEA_SELECT} WHERE i.id = @id`)
    .get({ me: req.user.id, id: Number(info.lastInsertRowid) });

  res.status(201).json({ idea: serializeIdea(row) });
});

api.post("/ideas/:id/water", requireUser, (req, res) => {
  const id = Number(req.params.id);
  const idea = db.prepare("SELECT * FROM ideas WHERE id = ?").get(id);
  if (!idea) return res.status(404).json({ error: "Ide tidak ditemukan." });
  if (idea.status !== "alive")
    return res.status(409).json({ error: "Ide ini sudah menjadi kompos." });
  if (idea.life_remaining_hours >= idea.life_total_hours - 0.05)
    return res.status(409).json({ error: "Ide ini masih penuh. Airnya belum terserap." });

  const already = db
    .prepare("SELECT 1 FROM waterings WHERE idea_id = ? AND user_id = ?")
    .get(id, req.user.id);
  if (already)
    return res
      .status(409)
      .json({ error: "Kamu sudah menyiram ide ini. Biarkan yang lain ikut merawat." });

  db.transaction(() => {
    db.prepare("INSERT INTO waterings (idea_id, user_id, created_at) VALUES (?, ?, ?)").run(
      id,
      req.user.id,
      Date.now()
    );
    db.prepare(
      `UPDATE ideas
          SET water_count = water_count + 1,
              life_remaining_hours = MIN(life_total_hours, life_remaining_hours + ?)
        WHERE id = ?`
    ).run(WATER_BONUS_HOURS, id);
  })();

  const row = db
    .prepare(`${IDEA_SELECT} WHERE i.id = @id`)
    .get({ me: req.user.id, id });

  res.json({ idea: serializeIdea(row) });
});

api.post("/ideas/:id/notes", requireUser, (req, res) => {
  const id = Number(req.params.id);
  const body = String(req.body?.body || "").trim();

  if (!db.prepare("SELECT 1 FROM ideas WHERE id = ?").get(id))
    return res.status(404).json({ error: "Ide tidak ditemukan." });
  if (body.length < 2) return res.status(400).json({ error: "Tulis sesuatu dulu." });
  if (body.length > 500) return res.status(400).json({ error: "Catatan maksimal 500 huruf." });

  const info = db
    .prepare("INSERT INTO notes (idea_id, user_id, body, created_at) VALUES (?, ?, ?, ?)")
    .run(id, req.user.id, body, Date.now());

  const note = db.prepare(`${NOTE_SELECT} WHERE n.id = ?`).get(Number(info.lastInsertRowid));
  res.status(201).json({ note: serializeNote(note) });
});

/* penanam ----------------------------------------------------------------- */

api.get("/users/:id", (req, res) => {
  const id = Number(req.params.id);
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(id);
  if (!user) return res.status(404).json({ error: "Penanam tidak ditemukan." });

  const ideas = db
    .prepare(`${IDEA_SELECT} WHERE i.user_id = @id ORDER BY i.planted_at DESC`)
    .all({ me: req.user?.id ?? 0, id });

  const stats = {
    alive: ideas.filter((i) => i.status === "alive").length,
    dead: ideas.filter((i) => i.status === "dead").length,
    wateringsGiven: db
      .prepare("SELECT COUNT(*) AS n FROM waterings WHERE user_id = ?")
      .get(id).n,
    compostYield: db
      .prepare("SELECT COALESCE(SUM(compost_yield), 0) AS n FROM ideas WHERE user_id = ?")
      .get(id).n,
  };

  res.json({
    user: {
      id: user.id,
      name: user.name,
      bio: user.bio,
      avatarHue: user.avatar_hue,
      createdAt: user.created_at,
    },
    stats,
    ideas: ideas.map(serializeIdea),
  });
});

app.use("/api", api);
app.use("/api", (_req, res) => res.status(404).json({ error: "Rute tidak ditemukan." }));
app.use((err, _req, res, _next) => {
  console.error("[kebun] kesalahan:", err);
  res.status(500).json({ error: "Ada yang salah di kebun. Coba lagi." });
});

const port = Number(process.env.PORT || 4000);
app.listen(port, "0.0.0.0", () => {
  console.log(`[kebun] api siap di http://0.0.0.0:${port}`);
});

setInterval(settleIdeas, 60_000).unref();
