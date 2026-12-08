import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useAppData } from "../context/AppData.jsx";
import Avatar from "./Avatar.jsx";

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const { stats } = useAppData();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="header-inner">
          <Link to="/" className="brand">
            <span className="brand-mark" aria-hidden="true">
              ❧
            </span>
            <span className="brand-text">
              Kebun Ide<em>yang Mati</em>
            </span>
          </Link>

          <nav className="nav" aria-label="Navigasi utama">
            <NavLink
              to="/"
              end
              className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
            >
              Kebun
            </NavLink>
            <NavLink
              to="/kuburan"
              className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
            >
              Kuburan
            </NavLink>
            <NavLink
              to="/cara-kerja"
              className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
            >
              Cara kerja
            </NavLink>
          </nav>

          <div className="header-right">
            <Link to="/cara-kerja" className="compost-pill" title="Kompos yang bisa dipakai siapa pun">
              <span className="compost-dot" aria-hidden="true" />
              <span className="compost-count">{stats ? stats.compost : "–"}</span>
              <span className="compost-label">kompos</span>
            </Link>

            {user ? (
              <div className="user-area">
                <Link to={`/penanam/${user.id}`} className="user-chip">
                  <Avatar name={user.name} hue={user.avatarHue} size={26} />
                  <span className="user-name">{user.name.split(" ")[0]}</span>
                </Link>
                <button type="button" className="btn-link" onClick={handleLogout}>
                  Keluar
                </button>
              </div>
            ) : (
              <div className="auth-links">
                <Link to="/masuk" className="btn btn-ghost btn-sm">
                  Masuk
                </Link>
                <Link to="/daftar" className="btn btn-primary btn-sm">
                  Daftar
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="site-main">{children}</main>

      <footer className="site-footer">
        <p>
          Kebun Ide yang Mati — ide ditanam, disiram bersama, lalu menjadi kompos untuk ide
          berikutnya.
        </p>
      </footer>
    </div>
  );
}
