import { db } from "./db.js";
import { hashPassword } from "./auth.js";

const HOUR = 3600000;

/**
 * Isi kebun pertama kali supaya komunitasnya tidak terasa kosong.
 * Hanya berjalan saat tabel pengguna masih kosong.
 */
export function seedIfEmpty() {
  const existing = db.prepare("SELECT COUNT(*) AS n FROM users").get().n;
  if (existing > 0) return;

  const now = Date.now();

  const people = [
    {
      email: "rani@kebun.id",
      name: "Rani Prameswari",
      hue: 96,
      bio: "Guru bahasa di Bantul. Menyimpan ide di buku tulis bersampul kain.",
    },
    {
      email: "bagas@kebun.id",
      name: "Bagas Nurwanto",
      hue: 38,
      bio: "Tukang servis sepeda. Percaya kota bisa diperbaiki lewat obrolan panjang.",
    },
    {
      email: "sari@kebun.id",
      name: "Sari Lestari",
      hue: 152,
      bio: "Perawat. Sedang belajar menanam cabai di pot bekas ember.",
    },
    {
      email: "dimas@kebun.id",
      name: "Dimas Aryo",
      hue: 214,
      bio: "Desainer grafis yang lelah dengan aplikasi yang terlalu pintar.",
    },
    {
      email: "nadia@kebun.id",
      name: "Nadia Rahma",
      hue: 322,
      bio: "Perekam suara hujan, suara pasar, dan suara kereta malam.",
    },
    {
      email: "demo@kebun.id",
      name: "Tamu Kebun",
      hue: 110,
      bio: "Akun contoh untuk berjalan-jalan melihat isi kebun.",
    },
  ];

  const insertUser = db.prepare(
    `INSERT INTO users (email, name, password_hash, bio, avatar_hue, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  );

  const ids = people.map((person, index) =>
    Number(
      insertUser.run(
        person.email,
        person.name,
        hashPassword("kebun123"),
        person.bio,
        person.hue,
        now - (240 - index * 6) * HOUR
      ).lastInsertRowid
    )
  );

  const ideas = [
    {
      planter: 0,
      title: "Warung yang dibayar pakai cerita",
      body:
        "Warung kecil di pinggir jalan yang tidak menerima uang. Pembeli membayar dengan satu cerita yang belum pernah didengar penjualnya, ditulis di kertas, lalu ditempel di dinding. Kalau ceritanya bagus, dapat tambahan lauk.",
      total: 30,
      remaining: 21.4,
      waterCount: 3,
      plantedAgo: 9,
      status: "alive",
    },
    {
      planter: 1,
      title: "Kelas bahasa isyarat di halte bus",
      body:
        "Setiap pagi satu halte punya pengajar sukarela yang mengajarkan sepuluh kosakata isyarat kepada orang yang sedang menunggu. Tidak ada kelas, tidak ada absen. Cukup sepuluh menit sambil menunggu bus yang telat.",
      total: 30,
      remaining: 4.2,
      waterCount: 2,
      plantedAgo: 26,
      status: "alive",
    },
    {
      planter: 2,
      title: "Perpustakaan benih di balai RW",
      body:
        "Lemari kecil berisi bibit cabai, tomat, dan kacang panjang. Warga meminjam bibit, menanam, lalu mengembalikan dua kali lipat benih dari panennya. Balai RW jadi bank yang tidak menyimpan uang.",
      total: 30,
      remaining: 28.6,
      waterCount: 0,
      plantedAgo: 1.5,
      status: "alive",
    },
    {
      planter: 3,
      title: "Sepuluh menit wajib bosan setiap hari",
      body:
        "Aplikasi yang tidak memberi apa pun. Ia hanya menghitung sepuluh menit dan mematikan semua notifikasi. Tidak ada skor, tidak ada streak, tidak ada laporan mingguan. Tujuannya cuma satu: membiarkan pikiran menganggur.",
      total: 30,
      remaining: 0,
      waterCount: 6,
      plantedAgo: 70,
      diedAgo: 20,
      status: "dead",
    },
    {
      planter: 4,
      title: "Radio hujan untuk tiap kota",
      body:
        "Satu kanal suara untuk setiap kota, isinya hanya rekaman hujan asli dari kota itu. Orang bisa menyalakannya untuk merasa sedang di rumah, atau untuk tidur di tempat yang tidak pernah hujan.",
      total: 30,
      remaining: 0,
      waterCount: 3,
      plantedAgo: 96,
      diedAgo: 40,
      status: "dead",
    },
    {
      planter: 0,
      title: "Tukang ojek yang jadi kurator kota",
      body:
        "Tukang ojek punya ingatan paling detail soal kota: gang mana yang banjir, warung mana yang tutup jam tiga. Beri mereka satu halaman untuk menuliskan itu, lalu tempel di halte. Peta kota yang ditulis dari jok belakang.",
      total: 30,
      remaining: 13.5,
      waterCount: 2,
      plantedAgo: 17,
      status: "alive",
    },
    {
      planter: 1,
      title: "Kantin sekolah yang menanam menunya sendiri",
      body:
        "Sebidang tanah di belakang sekolah dikerjakan murid. Menu kantin minggu depan ditentukan oleh apa yang siap dipanen, bukan sebaliknya. Kalau kangkung belum siap, ya tidak ada kangkung.",
      total: 30,
      remaining: 26,
      waterCount: 1,
      plantedAgo: 4,
      status: "alive",
    },
  ];

  const insertIdea = db.prepare(
    `INSERT INTO ideas
      (user_id, title, body, life_total_hours, life_remaining_hours, status,
       water_count, compost_used, compost_yield, planted_at, last_tick_at, died_at)
     VALUES (@user_id, @title, @body, @total, @remaining, @status,
       @waterCount, 0, @yield, @plantedAt, @now, @diedAt)`
  );
  const insertWatering = db.prepare(
    "INSERT INTO waterings (idea_id, user_id, created_at) VALUES (?, ?, ?)"
  );
  const insertNote = db.prepare(
    "INSERT INTO notes (idea_id, user_id, body, created_at) VALUES (?, ?, ?, ?)"
  );

  const ideaIds = [];

  db.transaction(() => {
    for (const idea of ideas) {
      const yielded =
        idea.status === "dead" ? Math.min(5, 1 + Math.floor(idea.waterCount / 2)) : 0;

      const id = Number(
        insertIdea.run({
          user_id: ids[idea.planter],
          title: idea.title,
          body: idea.body,
          total: idea.total,
          remaining: idea.remaining,
          status: idea.status,
          waterCount: idea.waterCount,
          yield: yielded,
          plantedAt: now - idea.plantedAgo * HOUR,
          now,
          diedAt: idea.diedAgo ? now - idea.diedAgo * HOUR : null,
        }).lastInsertRowid
      );
      ideaIds.push(id);

      // Penyiram: orang lain lebih dulu, supaya tidak ada yang menyiram ide sendiri.
      const others = ids.filter((uid) => uid !== ids[idea.planter]);
      for (let i = 0; i < idea.waterCount && i < others.length; i += 1) {
        insertWatering.run(id, others[i], now - (idea.plantedAgo - 1 - i) * HOUR);
      }
    }

    const notes = [
      [0, 2, "Aku pernah makan di warung yang minta dibayar pakai pantun. Ini versi yang jauh lebih dalam."],
      [0, 3, "Kalau ceritanya dikumpulkan setahun, bisa jadi buku kota yang tidak pernah ditulis siapa pun."],
      [1, 0, "Halte dekat rumahku ramai tiap pagi. Aku mau bantu ngajar kalau idenya hidup."],
      [3, 2, "Ide ini mati tepat saat aku mulai mencobanya. Rasanya pas sekali."],
      [4, 3, "Aku masih menyimpan rekaman hujan di balkon sejak 2019. Bisa aku kirim."],
      [5, 4, "Peta dari jok belakang itu kalimat yang bagus. Jangan hilang."],
    ];
    notes.forEach(([ideaIndex, authorIndex, body], i) => {
      insertNote.run(ideaIds[ideaIndex], ids[authorIndex], body, now - (30 - i * 4) * HOUR);
    });
  })();

  // ideaIds harus terisi sebelum catatan; diisi di dalam transaksi.
  console.log(`[kebun] kebun awal ditanam: ${people.length} penanam, ${ideas.length} ide`);
}
