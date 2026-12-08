import { Link } from "react-router-dom";
import { useAppData } from "../context/AppData.jsx";

const DEFAULTS = {
  baseLifeHours: 30,
  waterBonusHours: 6,
  compostCost: 2,
  compostBonusHours: 14,
  maxCompostYield: 5,
};

export default function RulesPage() {
  const { stats } = useAppData();
  const rules = { ...DEFAULTS, ...(stats?.rules ?? {}) };

  return (
    <div className="container narrow">
      <header className="page-head">
        <p className="eyebrow">Cara kerja</p>
        <h1>Kebun ini punya tiga aturan.</h1>
        <p className="lede">
          Tidak ada tombol simpan dan tidak ada koleksi. Yang ada hanya umur, air, dan kompos.
        </p>
      </header>

      <ol className="rules">
        <li>
          <h2>Ide punya umur</h2>
          <p>
            Setiap ide ditanam dengan <strong>{rules.baseLifeHours} jam</strong> umur, dan angkanya
            menyusut setiap detik — termasuk saat kamu tidur. Tidak ada cara menghentikannya. Yang
            bisa dilakukan hanya memperlambat.
          </p>
        </li>
        <li>
          <h2>Satu orang, satu siraman</h2>
          <p>
            Menyiram menambah <strong>{rules.waterBonusHours} jam</strong> umur, dan air tidak bisa
            membuat ide melebihi umur totalnya. Satu orang hanya boleh menyiram satu ide sekali.
            Artinya: ide yang bertahan lama adalah ide yang dirawat banyak orang, bukan satu orang
            yang gigih.
          </p>
        </li>
        <li>
          <h2>Yang mati menjadi kompos</h2>
          <p>
            Ide yang umurnya habis tidak dihapus. Ia menghasilkan 1 kompos, ditambah satu untuk
            setiap dua orang yang pernah menyiramnya — maksimal{" "}
            <strong>{rules.maxCompostYield} kompos</strong>. Jadi ide yang sempat dirawat meninggalkan
            tanah yang lebih subur.
          </p>
          <p>
            Kompos itu masuk ke kebun bersama, bukan ke kantong penanamnya. Siapa pun boleh
            memakainya saat menanam: <strong>{rules.compostCost} kompos</strong> menambah{" "}
            <strong>{rules.compostBonusHours} jam</strong> umur ide baru.
          </p>
        </li>
      </ol>

      <div className="rules-note">
        <p>
          Kenapa begitu? Karena ide yang tidak pernah menarik orang lain biasanya memang belum perlu
          dilanjutkan. Kebun ini bukan tempat menyimpan gagasan, tapi tempat menguji apakah ada orang
          yang mau bangun untuk merawatnya.
        </p>
      </div>

      <Link to="/tanam" className="btn btn-primary">
        Tanam ide
      </Link>
    </div>
  );
}
