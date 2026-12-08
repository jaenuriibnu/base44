import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import { useAppData } from "../context/AppData.jsx";
import Avatar from "../components/Avatar.jsx";
import IdeaCard from "../components/IdeaCard.jsx";
import { ago } from "../lib/format.js";

const SORTS = [
  { key: "urgent", label: "Paling sekarat" },
  { key: "new", label: "Baru ditanam" },
  { key: "watered", label: "Paling disiram" },
];

export default function GardenPage() {
  const { stats, refresh: refreshStats } = useAppData();
  const [sort, setSort] = useState("urgent");
  const [ideas, setIdeas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const data = await api.get(`/ideas?sort=${sort}`);
      setIdeas(data.ideas);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [sort]);

  useEffect(() => {
    setLoading(true);
    load();
  }, [load]);

  useEffect(() => {
    const timer = setInterval(() => {
      load();
      refreshStats();
    }, 30000);
    return () => clearInterval(timer);
  }, [load, refreshStats]);

  const rules = stats?.rules ?? {};

  return (
    <div className="container">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">
            Kebun komunitas
            {stats ? ` · ${stats.planterCount} penanam` : ""}
          </p>
          <h1>
            Ide di sini tidak disimpan.
            <br />
            <em>Ia dirawat.</em>
          </h1>
          <p className="lede">
            Setiap ide ditanam dengan umur {stats?.rules?.baseLifeHours ?? 30} jam dan menyusut
            terus, bahkan saat kamu tidur. Kalau tidak ada yang menyiram, ia mati dan menjadi
            kompos untuk ide orang lain.
          </p>
          <div className="hero-actions">
            <Link to="/tanam" className="btn btn-primary">
              Tanam ide
            </Link>
            <Link to="/cara-kerja" className="btn btn-ghost">
              Cara kerja kebun
            </Link>
          </div>
        </div>

        <div className="hero-stats">
          <div className="stat">
            <span className="stat-value">{stats ? stats.aliveCount : "–"}</span>
            <span className="stat-label">ide hidup</span>
          </div>
          <div className="stat">
            <span className="stat-value">{stats ? stats.deadCount : "–"}</span>
            <span className="stat-label">jadi kompos</span>
          </div>
          <div className="stat stat-accent">
            <span className="stat-value">{stats ? stats.compost : "–"}</span>
            <span className="stat-label">kompos bersama</span>
          </div>
        </div>
      </section>

      {stats && (stats.topWaterers.length > 0 || stats.recentDeaths.length > 0) && (
        <section className="garden-notes">
          {stats.topWaterers.length > 0 && (
            <div className="panel">
              <p className="panel-title">Penjaga kebun</p>
              <ul className="people">
                {stats.topWaterers.map((person) => (
                  <li key={person.id}>
                    <Link to={`/penanam/${person.id}`} className="person">
                      <Avatar name={person.name} hue={person.avatarHue} size={26} />
                      <span className="person-name">{person.name}</span>
                      <span className="person-meta">{person.count} siraman</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {stats.recentDeaths.length > 0 && (
            <div className="panel">
              <p className="panel-title">Baru menjadi kompos</p>
              <ul className="deaths">
                {stats.recentDeaths.map((idea) => (
                  <li key={idea.id}>
                    <Link to={`/ide/${idea.id}`} className="death-link">
                      {idea.title}
                    </Link>
                    <span className="person-meta">
                      +{idea.compostYield} kompos · {ago(idea.diedAt)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      <section className="garden-list">
        <div className="toolbar">
          <h2>Yang masih hidup</h2>
          <div className="sort-tabs" role="tablist" aria-label="Urutkan ide">
            {SORTS.map((item) => (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={sort === item.key}
                className={sort === item.key ? "tab active" : "tab"}
                onClick={() => setSort(item.key)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {error && <p className="error-banner">{error}</p>}

        {loading ? (
          <p className="muted">Menghitung umur ide…</p>
        ) : ideas.length === 0 ? (
          <div className="empty">
            <p>Belum ada ide yang hidup di kebun ini.</p>
            <Link to="/tanam" className="btn btn-primary">
              Tanam yang pertama
            </Link>
          </div>
        ) : (
          <div className="grid">
            {ideas.map((idea) => (
              <IdeaCard
                key={idea.id}
                idea={idea}
                onChanged={async () => {
                  await Promise.all([load(), refreshStats()]);
                }}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
