import React from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import "./Dashboard.css";

const weeklyConsumption = [
  { day: "Lun", value: 62 },
  { day: "Mar", value: 78 },
  { day: "Mer", value: 48 },
  { day: "Jeu", value: 88 },
  { day: "Ven", value: 66 },
  { day: "Sam", value: 95 },
  { day: "Dim", value: 55 },
];

const Dashboard = () => {
  // Données de démonstration : elles seront remplacées par les données de l'API.
  const stats = [
    { icon: "▦", label: "Ingrédients disponibles", value: "18", note: "Dans votre réfrigérateur", tone: "green" },
    { icon: "◷", label: "Bientôt périmés", value: "3", note: "À utiliser rapidement", tone: "orange" },
    { icon: "♧", label: "Recettes proposées", value: "3", note: "Selon votre inventaire", tone: "purple" },
    { icon: "€", label: "Économies estimées", value: "24,50 €", note: "Ce mois-ci", tone: "blue" },
  ];

  const nutrition = [
    { label: "Énergie", current: 1450, target: 2000, unit: "kcal", color: "nutrition-green" },
    { label: "Protéines", current: 72, target: 100, unit: "g", color: "nutrition-blue" },
    { label: "Glucides", current: 165, target: 250, unit: "g", color: "nutrition-purple" },
    { label: "Lipides", current: 48, target: 70, unit: "g", color: "nutrition-orange" },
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
              <h1>Bonjour ! <span>Bienvenue sur Frig'Lab</span></h1>
              <p className="dashboard-subtitle">
                Voici un aperçu de votre réfrigérateur et de votre suivi nutritionnel.
              </p>
            </div>
            <div className="dashboard-date">
              <span className="date-dot" />
              Tableau de bord
            </div>
          </div>

          <section className="dashboard-stats-grid" aria-label="Résumé">
            {stats.map((item) => (
              <article className="dashboard-stat-card" key={item.label}>
                <div className={`dashboard-stat-icon ${item.tone}`}>{item.icon}</div>
                <div className="dashboard-stat-label">{item.label}</div>
                <div className="dashboard-stat-value">{item.value}</div>
                <div className="dashboard-stat-note">{item.note}</div>
              </article>
            ))}
          </section>

          <section className="dashboard-main-grid">
            <article className="dashboard-panel nutrition-panel">
              <div className="dashboard-panel-header">
                <div>
                  <p className="dashboard-eyebrow">SUIVI QUOTIDIEN</p>
                  <h2>Votre nutrition aujourd'hui</h2>
                </div>
                <span className="dashboard-small-pill">Aujourd'hui</span>
              </div>
              <p className="dashboard-panel-description">
                Comparaison de vos apports avec vos objectifs nutritionnels.
              </p>
              <div className="nutrition-progress-list">
                {nutrition.map((item) => {
                  const percent = Math.min(100, Math.round((item.current / item.target) * 100));
                  return (
                    <div className="nutrition-progress-item" key={item.label}>
                      <div className="nutrition-progress-top">
                        <span>{item.label}</span>
                        <strong>{item.current.toLocaleString("fr-FR")} / {item.target} {item.unit}</strong>
                      </div>
                      <div className="nutrition-track">
                        <div className={`nutrition-fill ${item.color}`} style={{ width: `${percent}%` }} />
                      </div>
                      <div className="nutrition-percent">{percent}% de l'objectif</div>
                    </div>
                  );
                })}
              </div>
              <div className="dashboard-info-note">
                <span>i</span>
                <p>Les valeurs affichées sont des exemples. Le suivi réel dépendra de votre profil nutritionnel et des repas enregistrés.</p>
              </div>
            </article>

            <article className="dashboard-panel expiration-panel">
              <div className="dashboard-panel-header">
                <div>
                  <p className="dashboard-eyebrow">À SURVEILLER</p>
                  <h2>Dates de péremption</h2>
                </div>
                <span className="expiration-count">3</span>
              </div>
              <p className="dashboard-panel-description">Pensez à utiliser ces ingrédients prochainement.</p>
              <div className="expiration-list">
                <div className="expiration-item">
                  <div className="expiration-food-icon">🥛</div>
                  <div className="expiration-food-info"><strong>Lait</strong><span>Quantité : 1 L</span></div>
                  <span className="expiration-tag urgent">Aujourd'hui</span>
                </div>
                <div className="expiration-item">
                  <div className="expiration-food-icon">🥬</div>
                  <div className="expiration-food-info"><strong>Salade</strong><span>Quantité : 1 pièce</span></div>
                  <span className="expiration-tag soon">Demain</span>
                </div>
                <div className="expiration-item">
                  <div className="expiration-food-icon">🍅</div>
                  <div className="expiration-food-info"><strong>Tomates</strong><span>Quantité : 500 g</span></div>
                  <span className="expiration-tag soon">Dans 2 jours</span>
                </div>
              </div>
              <a className="dashboard-text-link" href="/ingredients">Consulter les ingrédients <span>→</span></a>
            </article>
          </section>

          <section className="dashboard-bottom-grid">
            <article className="dashboard-panel consumption-panel">
              <div className="dashboard-panel-header">
                <div>
                  <p className="dashboard-eyebrow">VOTRE ACTIVITÉ</p>
                  <h2>Suivi nutritionnel</h2>
                </div>
                <span className="dashboard-small-pill">7 derniers jours</span>
              </div>
              <p className="dashboard-panel-description">Aperçu illustratif de votre activité alimentaire.</p>
              <div className="weekly-chart" role="img" aria-label="Graphique de démonstration sur sept jours">
                {weeklyConsumption.map((item) => (
                  <div className="weekly-chart-column" key={item.day}>
                    <div className="weekly-chart-bar-wrap">
                      <div className="weekly-chart-bar" style={{ height: `${item.value}%` }} />
                    </div>
                    <span>{item.day}</span>
                  </div>
                ))}
              </div>
            </article>

            <article className="dashboard-impact-card">
              <div className="impact-leaf">✳</div>
              <p className="dashboard-eyebrow">VOTRE IMPACT</p>
              <h2>Chaque ingrédient compte.</h2>
              <p>Suivez les économies réalisées et les déchets alimentaires évités grâce à une meilleure gestion de votre réfrigérateur.</p>
              <div className="impact-metrics">
                <div><strong>2,4 kg</strong><span>Déchets évités*</span></div>
                <div><strong>24,50 €</strong><span>Économies*</span></div>
              </div>
              <small>* Valeurs de démonstration.</small>
            </article>
          </section>

          <div className="dashboard-footer-note">
            Les données présentées sur cette page sont provisoires et servent à illustrer l'interface.
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
