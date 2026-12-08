import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) navigate("/", { replace: true });
  }, [user, navigate]);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="container narrow">
      <div className="auth-card">
        <p className="eyebrow">Masuk</p>
        <h1>Kembali ke kebun.</h1>
        <p className="lede">Masuk supaya bisa menanam, menyiram, dan menulis catatan.</p>

        <form className="auth-form" onSubmit={submit}>
          <label className="field">
            <span className="field-label">Email</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />
          </label>

          <label className="field">
            <span className="field-label">Kata sandi</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
          </label>

          {error && <p className="field-error">{error}</p>}

          <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
            {busy ? "Masuk…" : "Masuk"}
          </button>
        </form>

        <p className="hint">
          Belum punya akun? <Link to="/daftar">Daftar dulu</Link>.
        </p>

        <button
          type="button"
          className="demo-hint"
          onClick={() => {
            setEmail("demo@kebun.id");
            setPassword("kebun123");
          }}
        >
          Akun contoh: <code>demo@kebun.id</code> / <code>kebun123</code> — klik untuk mengisi
        </button>
      </div>
    </div>
  );
}
