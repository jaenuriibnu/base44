import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useAppData } from "../context/AppData.jsx";
import { useLiveLife } from "../hooks/useLiveLife.js";
import { hoursText, toneFor, toneLabel } from "../lib/format.js";
import Avatar from "./Avatar.jsx";
import VitalityBar from "./VitalityBar.jsx";

export default function IdeaCard({ idea, onChanged }) {
  const { user } = useAuth();
  const { stats } = useAppData();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { remaining, percent } = useLiveLife(idea);

  const tone = toneFor(percent);
  const bonus = stats?.rules?.waterBonusHours ?? 6;

  const water = async () => {
    setBusy(true);
    setError("");
    try {
      await api.post(`/ideas/${idea.id}/water`);
      await onChanged?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  let action;
  if (idea.status !== "alive") {
    action = <span className="card-state">jadi kompos</span>;
  } else if (!user) {
    action = (
      <Link to="/masuk" className="btn btn-water btn-sm">
        Siram
      </Link>
    );
  } else if (idea.wateredByMe) {
    action = <span className="card-state">sudah kamu siram</span>;
  } else if (percent > 99) {
    action = <span className="card-state">masih penuh</span>;
  } else {
    action = (
      <button type="button" className="btn btn-water btn-sm" onClick={water} disabled={busy}>
        {busy ? "Menyiram…" : `Siram +${bonus}j`}
      </button>
    );
  }

  return (
    <article className={`idea-card tone-${tone}`}>
      <div className="card-top">
        <span className={`status-chip ${tone}`}>{toneLabel(percent)}</span>
        <span className="card-time">
          {idea.status === "dead" ? "mati" : `sisa ${hoursText(remaining)}`}
        </span>
      </div>

      <Link to={`/ide/${idea.id}`} className="card-title">
        {idea.title}
      </Link>
      <p className="card-excerpt">{idea.body}</p>

      <VitalityBar percent={percent} tone={tone} />

      <div className="card-foot">
        <Link to={`/penanam/${idea.planter.id}`} className="person">
          <Avatar name={idea.planter.name} hue={idea.planter.avatarHue} size={24} />
          <span className="person-name">{idea.planter.name.split(" ")[0]}</span>
          <span className="person-meta">{idea.waterCount} siraman</span>
        </Link>
        {action}
      </div>

      {error && <p className="card-error">{error}</p>}
    </article>
  );
}
