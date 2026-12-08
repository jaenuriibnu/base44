import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api.js";
import Avatar from "../components/Avatar.jsx";
import IdeaCard from "../components/IdeaCard.jsx";
import { useAppData } from "../context/AppData.jsx";
import { dateText } from "../lib/format.js";

export default function ProfilePage() {
  const { id } = useParams();
  const { refresh: refreshStats } = useAppData();
  const [data, setData] = useState(null);
  const [status, setStatus] = useState("loading");

  const load = useCallback(async () => {
    try {
      setData(await api.get(`/users/${id}`));
      setStatus("ready");
    } catch {
      setStatus("missing");
    }
  }, [id]);

  useEffect(() => {
    setStatus("loading");
    load();
  }, [load]);

  if (status === "loading") {
    return (
      <div className="container narrow">
        <p className="muted">Membuka profil…</p>
      </div>
    );
  }

  if (status !== "ready" || !data) {
    return (
      <div className="container narrow">
        <div className="empty">
          <p>Penanam ini tidak ditemukan.</p>
          <Link to="/" className="btn btn-ghost">
            Kembali ke kebun
          </Link>
        </div>
      </div>
    );
  }

  const { user, stats, ideas } = data;

  return (
    <div className="container narrow">
      <header className="profile-head">
        <Avatar name={user.name} hue={user.avatarHue} size={64} />
        <div>
          <h1>{user.name}</h1>
          {user.bio ? <p className="profile-bio">{user.bio}</p> : null}
          <p className="person-meta">menanam sejak {dateText(user.createdAt)}</p>
        </div>
      </header>

      <div className="profile-stats">
        <div className="stat">
          <span className="stat-value">{stats.alive}</span>
          <span className="stat-label">ide hidup</span>
        </div>
        <div className="stat">
          <span className="stat-value">{stats.dead}</span>
          <span className="stat-label">jadi kompos</span>
        </div>
        <div className="stat">
          <span className="stat-value">{stats.wateringsGiven}</span>
          <span className="stat-label">kali menyiram</span>
        </div>
        <div className="stat stat-accent">
          <span className="stat-value">{stats.compostYield}</span>
          <span className="stat-label">kompos disumbang</span>
        </div>
      </div>

      <section className="garden-list">
        <div className="toolbar">
          <h2>Ide yang ditanam</h2>
        </div>
        {ideas.length === 0 ? (
          <div className="empty">
            <p>Belum ada yang ditanam dari akun ini.</p>
            <Link to="/tanam" className="btn btn-primary">
              Tanam ide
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
