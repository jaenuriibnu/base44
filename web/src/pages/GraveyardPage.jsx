import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import { ago } from "../lib/format.js";

export default function GraveyardPage() {
  const [ideas, setIdeas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api
      .get("/graveyard")
      .then((data) => {
        if (active) setIdeas(data.ideas);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="container narrow">
      <header className="page-head">
        <p className="eyebrow">Kuburan</p>
        <h1>Yang sudah selesai.</h1>
        <p className="lede">
          Ide di sini tidak dihapus. Ia mati, lalu komposnya dipakai ide orang lain. Membaca kuburan
          adalah bagian dari berkebun.
        </p>
      </header>

      {error && <p className="error-banner">{error}</p>}

      {loading ? (
        <p className="muted">Menghitung batu nisan…</p>
      ) : ideas.length === 0 ? (
        <div className="empty">
          <p>Belum ada ide yang mati. Kebun ini masih terlalu rajin disiram.</p>
          <Link to="/" className="btn btn-ghost">
            Lihat yang hidup
          </Link>
        </div>
      ) : (
        <div className="graves">
          {ideas.map((idea) => (
            <Link key={idea.id} to={`/ide/${idea.id}`} className="grave">
              <p className="grave-title">{idea.title}</p>
              <p className="grave-meta">
                {idea.planter.name} · mati {ago(idea.diedAt)} · {idea.waterCount} siraman
              </p>
              <p className="grave-yield">+{idea.compostYield} kompos</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
