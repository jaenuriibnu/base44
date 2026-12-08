import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useAppData } from "../context/AppData.jsx";

export default function PlantPage() {
  const { user, loading } = useAuth();
  const { stats, refresh } = useAppData();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [useCompost, setUseCompost] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const rules = stats?.rules ?? {
    baseLifeHours: 30,
    compostCost: 2,
    compostBonusHours: 14,
  };
  const compost = stats?.compost ?? 0;
  const canCompost = compost >= rules.compostCost;
  const totalHours = rules.baseLifeHours + (useCompost ? rules.compostBonusHours : 0);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { idea } = await api.post("/ideas", { title, body, useCompost });
      await refresh();
      navigate(`/ide/${idea.id}`);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="container narrow">
        <p className="muted">Membuka kebun…</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container narrow">
        <div className="empty">
          <p>Untuk menanam ide, kamu perlu punya nama di kebun ini.</p>
          <div className="hero-actions">
            <Link to="/masuk" className="btn btn-primary">
              Masuk
            </Link>
            <Link to="/daftar" className="btn btn-ghost">
              Daftar
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container narrow">
      <header className="page-head">
        <p className="eyebrow">Menanam</p>
        <h1>Tanam satu ide.</h1>
        <p className="lede">
          Ia akan hidup {rules.baseLifeHours} jam, kecuali ada orang lain yang menyiramnya. Tulis
          dengan cukup jelas supaya orang bisa membayangkan ikut merawatnya.
        </p>
      </header>

      <form className="plant-form" onSubmit={submit}>
        <label className="field">
          <span className="field-label">Judul ide</span>
          <input
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Contoh: Warung yang dibayar pakai cerita"
            maxLength={90}
            required
          />
          <span className="hint">{title.length}/90</span>
        </label>

        <label className="field">
          <span className="field-label">Ceritakan idenya</span>
          <textarea
            value={body}
            onChange={(event) => setBody(event.target.value)}
            placeholder="Apa yang terjadi, siapa yang terlibat, kenapa ini belum ada…"
            maxLength={900}
            rows={7}
            required
          />
          <span className="hint">{body.length}/900</span>
        </label>

        <label className={`compost-option ${canCompost ? "" : "disabled"}`}>
          <input
            type="checkbox"
            checked={useCompost && canCompost}
            onChange={(event) => setUseCompost(event.target.checked)}
            disabled={!canCompost}
          />
          <span>
            <strong>Disuburkan dengan kompos</strong>
            <span className="hint">
              Pakai {rules.compostCost} kompos dari kebun bersama untuk menambah{" "}
              {rules.compostBonusHours} jam umur. Tersedia sekarang: {compost} kompos.
            </span>
          </span>
        </label>

        <p className="plant-preview">
          Ide ini akan mulai dengan umur <strong>{totalHours} jam</strong>.
        </p>

        {error && <p className="field-error">{error}</p>}

        <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
          {busy ? "Menanam…" : "Tanam di kebun"}
        </button>
      </form>
    </div>
  );
}
