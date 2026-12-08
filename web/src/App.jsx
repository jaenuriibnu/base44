import { useEffect } from "react";
import { Link, Route, Routes, useLocation } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import GardenPage from "./pages/GardenPage.jsx";
import GraveyardPage from "./pages/GraveyardPage.jsx";
import IdeaPage from "./pages/IdeaPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import PlantPage from "./pages/PlantPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import RulesPage from "./pages/RulesPage.jsx";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);
  return null;
}

function NotFound() {
  return (
    <div className="container narrow">
      <div className="empty">
        <p>Halaman ini tidak ada di kebun.</p>
        <Link to="/" className="btn btn-ghost">
          Kembali ke kebun
        </Link>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Layout>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<GardenPage />} />
        <Route path="/ide/:id" element={<IdeaPage />} />
        <Route path="/tanam" element={<PlantPage />} />
        <Route path="/kuburan" element={<GraveyardPage />} />
        <Route path="/penanam/:id" element={<ProfilePage />} />
        <Route path="/masuk" element={<LoginPage />} />
        <Route path="/daftar" element={<RegisterPage />} />
        <Route path="/cara-kerja" element={<RulesPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  );
}
