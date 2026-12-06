
import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import api from "../services/api";
import "./Dashboard.css";

const Dashboard = () => {
  const [ingredients, setIngredients] = useState([]);
  const [expiring, setExpiring] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [ingredientsResponse, expiringResponse] = await Promise.all([
          api.get("ingredients/"),
          api.get("ingredients/expiring/"),
        ]);

        const allIngredients = ingredientsResponse.data;
        const expiringIngredients = expiringResponse.data;

        setIngredients(
          Array.isArray(allIngredients)
            ? allIngredients
            : allIngredients.results || []
        );

        setExpiring(
          Array.isArray(expiringIngredients)
            ? expiringIngredients
            : expiringIngredients.results || []
        );
      } catch (err) {
        console.error("Dashboard error:", err);
        setError("Impossible de charger les données. Vérifiez votre connexion.");
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const getExpirationLabel = (date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const expiration = new Date(date + "T00:00:00");
    const difference = Math.round(
      (expiration - today) / (1000 * 60 * 60 * 24)
    );

    if (difference === 0) return "Aujourd'hui";
    if (difference === 1) return "Demain";
    return `Dans ${difference} jours`;
  };

  const getCategoryIcon = (category) => {
    const icons = {
      fruits: "🍎",
      vegetables: "🥬",
      dairy: "🥛",
      meat: "🥩",
      fish: "🐟",
      grains: "🌾",
      other: "🍽️",
    };

    return icons[category] || "🍽️";
  };

  const stats = [
    {
      icon: "▦",
      label: "Ingrédients disponibles",
      value: ingredients.length,
      note: "Dans votre réfrigérateur",
      tone: "green",
    },
    {
      icon: "◷",
      label: "Bientôt périmés",
      value: expiring.length,
      note: "À utiliser rapidement",
      tone: "orange",
    },
    {
      icon: "♧",
      label: "Recettes proposées",
      value: "À venir",
      note: "Recommandations IA",
      tone: "purple",
    },
    {
      icon: "€",
      label: "Économies estimées",
      value: "—",
      note: "Calcul à implémenter",
      tone: "blue",
    },
  ];

  return (
    <div className="refrigerator-layout">
      <Sidebar />

      <div className="main-wrapper">
        <Navbar />

        <main className="main-content dashboard-page">

          <div className="dashboard-heading">
            <div>
              <p className="dashboard-eyebrow">VOTRE ESPACE</p>
              <h1>
                Bonjour ! <span>Bienvenue sur Frig'Lab</span>
              </h1>
              <p className="dashboard-subtitle">
                Voici un aperçu réel de votre réfrigérateur.
              </p>
            </div>

            <div className="dashboard-date">
              <span className="date-dot" />
              Tableau de bord
            </div>
          </div>

          {error && (
            <div className="dashboard-info-note">
              <span>!</span>
              <p>{error}</p>
            </div>
          )}

          <section className="dashboard-stats-grid">
            {stats.map((item) => (
              <article className="dashboard-stat-card" key={item.label}>
                <div className={`dashboard-stat-icon ${item.tone}`}>
                  {item.icon}
                </div>

                <div className="dashboard-stat-label">
                  {item.label}
                </div>

                <div className="dashboard-stat-value">
                  {loading ? "..." : item.value}
                </div>

                <div className="dashboard-stat-note">
                  {item.note}
                </div>
              </article>
            ))}
          </section>

          <section className="dashboard-main-grid">

            <article className="dashboard-panel nutrition-panel">
              <div className="dashboard-panel-header">
                <div>
                  <p className="dashboard-eyebrow">VOTRE INVENTAIRE</p>
                  <h2>Résumé de votre réfrigérateur</h2>
                </div>
              </div>

              <p className="dashboard-panel-description">
                Répartition réelle de vos ingrédients par catégorie.
              </p>

              <div className="nutrition-progress-list">
                {loading ? (
                  <p>Chargement des ingrédients...</p>
                ) : ingredients.length === 0 ? (
                  <p>Aucun ingrédient enregistré.</p>
                ) : (
                  Object.entries(
                    ingredients.reduce((groups, item) => {
                      const category = item.category || "other";
                      groups[category] = (groups[category] || 0) + 1;
                      return groups;
                    }, {})
                  ).map(([category, count]) => (
                    <div
                      className="nutrition-progress-item"
                      key={category}
                    >
                      <div className="nutrition-progress-top">
                        <span>
                          {getCategoryIcon(category)} {category}
                        </span>
                        <strong>{count} ingrédient(s)</strong>
                      </div>

                      <div className="nutrition-track">
                        <div
                          className="nutrition-fill nutrition-green"
                          style={{
                            width: `${(count / ingredients.length) * 100}%`,
                          }}
                        />
                      </div>

                      <div className="nutrition-percent">
                        {Math.round((count / ingredients.length) * 100)}%
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="dashboard-info-note">
                <span>i</span>
                <p>
                  Les catégories sont calculées à partir des ingrédients
                  enregistrés dans votre compte.
                </p>
              </div>
            </article>

            <article className="dashboard-panel expiration-panel">
              <div className="dashboard-panel-header">
                <div>
                  <p className="dashboard-eyebrow">À SURVEILLER</p>
                  <h2>Dates de péremption</h2>
                </div>

                <span className="expiration-count">
                  {loading ? "..." : expiring.length}
                </span>
              </div>

              <p className="dashboard-panel-description">
                Ingrédients qui expirent dans les trois prochains jours.
              </p>

              <div className="expiration-list">
                {loading ? (
                  <p>Chargement...</p>
                ) : expiring.length === 0 ? (
                  <p>Aucun ingrédient proche de sa date de péremption.</p>
                ) : (
                  expiring.map((item) => (
                    <div className="expiration-item" key={item.id}>
                      <div className="expiration-food-icon">
                        {getCategoryIcon(item.category)}
                      </div>

                      <div className="expiration-food-info">
                        <strong>{item.name}</strong>
                        <span>
                          Quantité : {item.quantity} {item.unit}
                        </span>
                      </div>

                      <span
                        className={`expiration-tag ${
                          getExpirationLabel(item.expiration_date) ===
                          "Aujourd'hui"
                            ? "urgent"
                            : "soon"
                        }`}
                      >
                        {getExpirationLabel(item.expiration_date)}
                      </span>
                    </div>
                  ))
                )}
              </div>

              <a
                className="dashboard-text-link"
                href="/ingredients"
              >
                Consulter les ingrédients <span>→</span>
              </a>
            </article>

          </section>

          <div className="dashboard-footer-note">
            Les statistiques d'inventaire proviennent de votre base
            de données. Les recettes, économies et données nutritionnelles
            seront intégrées dans les prochaines étapes.
          </div>

        </main>
      </div>
    </div>
  );
};

export default Dashboard;
