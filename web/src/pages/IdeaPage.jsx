import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api.js";
import Avatar from "../components/Avatar.jsx";
import VitalityBar from "../components/VitalityBar.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useAppData } from "../context/AppData.jsx";
import { useLiveLife } from "../hooks/useLiveLife.js";
import { ago, hoursText, toneFor, toneLabel } from "../lib/format.js";

export default function IdeaPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { stats, refresh: refreshStats } = useAppData();

  const [data, setData] = useState(null);
  const [status, setStatus] = useState("loading");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [noteBody, setNoteBody] = useState("");
  const [noteError, setNoteError] = useState("");
  const [noteBusy, setNoteBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const result = await api.get(`/ideas/${id}`);
      setData(result);
      setStatus("ready");
    } catch (err) {
      setMessage(err.message);
      setStatus(err.status === 404 ? "missing" : "error");
    }
  }, [id]);

  useEffect(() => {
    setStatus("loading");
    setData(null);
    load();
  }, [load]);

  const water = async () => {
    setBusy(true);
    setMessage("");
    try {
      const result = await api.post(`/ideas/${id}/water`);
      setData((prev) => ({ ...prev, idea: result.idea, wateredByMe: true }));
      await refreshStats();
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  };

  const submitNote = async (event) => {
    event.preventDefault();
    setNoteBusy(true);
    setNoteError("");
    try {
      const { note } = await api.post(`/ideas/${id}/notes`, { body: noteBody });
      setData((prev) => ({ ...prev, notes: [...prev.notes, note] }));
      setNoteBody("");
    } catch (err) {
      setNoteError(err.message);
    } finally {
      setNoteBusy(false);
    }
  };

  const idea = data?.idea ?? null;
  const { remaining, percent } = useLiveLife(idea);

  if (status === "loading") {
    return (
      <div className="container narrow">
        <p className="muted">Membuka ide…</p>
      </div>
    );
  }

  if (status !== "ready" || !idea) {
    return (
      <div className="container narrow">
        <div className="empty">
          <p>{message || "Ide tidak ditemukan."}</p>
          <Link to="/" className="btn btn-ghost">
            Kembali ke kebun
          </Link>
        </div>
      </div>
    );
  }

  const tone = toneFor(percent);
  const dead = idea.status === "dead";

  return (
    <div className="container narrow">
      <Link to="/" className="back-link">
        ← Kembali ke kebun
      </Link>

      <article className="idea-detail">
        <header className="idea-head">
          <div className="idea-head-copy">
            <p className="eyebrow">{dead ? "Sudah menjadi kompos" : toneLabel(percent)}</p>
            <h1>{idea.title}</h1>
            <p className="idea-by">
              <Avatar name={idea.planter.name} hue={idea.planter.avatarHue} size={26} />
              <Link to={`/penanam/${idea.planter.id}`}>{idea.planter.name}</Link>
              <span className="person-meta">menanam {ago(idea.plantedAt)}</span>
            </p>
          </div>

          <div className={`life-box ${tone}`}>
            <span className="life-number">
              {dead ? `+${idea.compostYield}` : hoursText(remaining)}
            </span>
            <span className="life-label">{dead ? "kompos ditinggalkan" : "sisa umur"}</span>
          </div>
        </header>

        <VitalityBar percent={percent} tone={tone} size="lg" />

        <div className="life-meta">
          <span>{Math.round(percent)}% kekuatan</span>
          <span>{idea.waterCount} siraman</span>
          <span>umur total {idea.lifeTotalHours} jam</span>
          {idea.compostUsed > 0 && <span>disuburkan {idea.compostUsed} kompos</span>}
        </div>

        <p className="idea-body">{idea.body}</p>

        {dead ? (
          <div className="tombstone">
            <p className="tombstone-title">Ide ini sudah selesai.</p>
            <p>
              Ia meninggalkan <strong>{idea.compostYield} kompos</strong> untuk kebun bersama. Yang
              bisa kita lakukan sekarang hanya satu: menanam yang baru.
            </p>
            <Link to="/tanam" className="btn btn-primary">
              Tanam ide baru
            </Link>
          </div>
        ) : (
          <div className="water-row">
            {!user ? (
              <Link to="/masuk" className="btn btn-primary">
                Masuk untuk menyiram
              </Link>
            ) : data.wateredByMe ? (
              <span className="card-state">Kamu sudah menyiram ide ini.</span>
            ) : percent > 99 ? (
              <span className="card-state">Ide ini masih penuh — airnya belum terserap.</span>
            ) : (
              <button type="button" className="btn btn-primary" onClick={water} disabled={busy}>
                {busy ? "Menyiram…" : `Siram (+${stats?.rules?.waterBonusHours ?? 6} jam)`}
              </button>
            )}
            <p className="hint">
              Satu orang hanya bisa menyiram satu ide sekali. Air tidak bisa melebihi umur total
              ide.
            </p>
            {message && <p className="field-error">{message}</p>}
          </div>
        )}

        <section className="notes">
          <h2>
            Catatan dari kebun <span className="count">{data.notes.length}</span>
          </h2>

          {data.notes.length === 0 ? (
            <p className="muted">Belum ada yang menulis apa-apa di sini.</p>
          ) : (
            <ul className="note-list">
              {data.notes.map((note) => (
                <li key={note.id} className="note">
                  <div className="note-head">
                    <Avatar name={note.author.name} hue={note.author.avatarHue} size={24} />
                    <Link to={`/penanam/${note.author.id}`}>{note.author.name}</Link>
                    <span className="person-meta">{ago(note.createdAt)}</span>
                  </div>
                  <p>{note.body}</p>
                </li>
              ))}
            </ul>
          )}

          {user ? (
            <form className="note-form" onSubmit={submitNote}>
              <textarea
                value={noteBody}
                onChange={(event) => setNoteBody(event.target.value)}
                placeholder="Tambah catatan, pertanyaan, atau tawaran bantuan…"
                maxLength={500}
                rows={3}
              />
              <div className="note-form-foot">
                <span className="hint">{noteBody.length}/500</span>
                <button type="submit" className="btn btn-ghost btn-sm" disabled={noteBusy}>
                  {noteBusy ? "Mengirim…" : "Kirim catatan"}
                </button>
              </div>
              {noteError && <p className="field-error">{noteError}</p>}
            </form>
          ) : (
            <p className="hint">
              <Link to="/masuk">Masuk</Link> untuk ikut menulis catatan.
            </p>
          )}
        </section>
      </article>
    </div>
  );
}
