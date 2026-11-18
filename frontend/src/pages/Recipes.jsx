import React, { useMemo, useState } from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import "./Recipes.css";

const recipesData = [
  {
    id: 1,
    title: "Salade méditerranéenne",
    category: "Déjeuner",
    time: 20,
    portions: 2,
    score: 96,
    calories: 320,
    protein: 12,
    fat: 18,
    saturatedFat: 3,
    carbs: 28,
    sugars: 7,
    fiber: 6,
    salt: 1.2,
    image: "🥗",
    description: "Une salade fraîche et équilibrée à base de légumes, idéale pour un repas léger.",
    available: ["Tomates", "Concombre", "Salade", "Huile d'olive"],
    missing: ["Feta"],
    substitutions: [{ from: "Feta", to: "Fromage frais ou tofu" }],
    utensils: ["Saladier", "Couteau", "Planche à découper"],
    ingredients: [
      { name: "Tomates", quantity: "2 pièces", available: true },
      { name: "Concombre", quantity: "1/2 pièce", available: true },
      { name: "Salade", quantity: "1 poignée", available: true },
      { name: "Huile d'olive", quantity: "1 cuillère à soupe", available: true },
      { name: "Feta", quantity: "50 g", available: false },
    ],
    steps: [
      "Laver soigneusement les légumes.",
      "Couper les tomates et le concombre en morceaux.",
      "Déposer la salade et les légumes dans un saladier.",
      "Ajouter la feta ou sa substitution, puis assaisonner avec l'huile d'olive.",
    ],
  },
  {
    id: 2,
    title: "Omelette aux légumes",
    category: "Dîner",
    time: 15,
    portions: 1,
    score: 91,
    calories: 285,
    protein: 19,
    fat: 20,
    saturatedFat: 6,
    carbs: 9,
    sugars: 4,
    fiber: 2,
    salt: 1.1,
    image: "🍳",
    description: "Une omelette simple et nourrissante pour valoriser les ingrédients disponibles.",
    available: ["Œufs", "Tomates", "Oignon"],
    missing: ["Persil"],
    substitutions: [{ from: "Persil", to: "Ciboulette ou herbes séchées" }],
    utensils: ["Poêle", "Bol", "Fouet", "Spatule"],
    ingredients: [
      { name: "Œufs", quantity: "2 pièces", available: true },
      { name: "Tomates", quantity: "1 pièce", available: true },
      { name: "Oignon", quantity: "1/2 pièce", available: true },
      { name: "Persil", quantity: "Quelques brins", available: false },
    ],
    steps: [
      "Laver et couper les légumes en petits dés.",
      "Battre les œufs dans un bol.",
      "Faire revenir l'oignon et les tomates dans une poêle.",
      "Verser les œufs battus et cuire à feu doux jusqu'à obtenir la texture souhaitée.",
    ],
  },
  {
    id: 3,
    title: "Smoothie banane et lait",
    category: "Petit-déjeuner",
    time: 5,
    portions: 1,
    score: 88,
    calories: 210,
    protein: 8,
    fat: 5,
    saturatedFat: 3,
    carbs: 34,
    sugars: 22,
    fiber: 3,
    salt: 0.2,
    image: "🥤",
    description: "Une boisson onctueuse et rapide à préparer pour commencer la journée.",
    available: ["Lait", "Banane"],
    missing: ["Flocons d'avoine"],
    substitutions: [{ from: "Flocons d'avoine", to: "Graines de chia" }],
    utensils: ["Mixeur", "Verre doseur", "Verre"],
    ingredients: [
      { name: "Lait", quantity: "200 ml", available: true },
      { name: "Banane", quantity: "1 pièce", available: true },
      { name: "Flocons d'avoine", quantity: "20 g", available: false },
    ],
    steps: [
      "Éplucher la banane et la couper en rondelles.",
      "Verser le lait dans le mixeur.",
      "Ajouter la banane et les flocons d'avoine ou leur substitution.",
      "Mixer jusqu'à obtenir une texture homogène et servir frais.",
    ],
  },
];

const nutritionLabels = [
  ["Énergie", "calories", "kcal"],
  ["Protéines", "protein", "g"],
  ["Lipides", "fat", "g"],
  ["Acides gras saturés", "saturatedFat", "g"],
  ["Glucides", "carbs", "g"],
  ["Sucres", "sugars", "g"],
  ["Fibres", "fiber", "g"],
  ["Sel", "salt", "g"],
];

const Recipes = () => {
  const [selectedCategory, setSelectedCategory] = useState("Toutes");
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [generated, setGenerated] = useState(false);

  const filteredRecipes = useMemo(() => {
    if (selectedCategory === "Toutes") return recipesData;
    return recipesData.filter((recipe) => recipe.category === selectedCategory);
  }, [selectedCategory]);

  const generateRecipes = () => {
    setGenerated(true);
    setSelectedCategory("Toutes");
  };

  const createShoppingList = (recipe) => {
    const missingItems = recipe.ingredients
      .filter((ingredient) => !ingredient.available)
      .map((ingredient) => `- ${ingredient.name} : ${ingredient.quantity}`)
      .join("\n");
    const content = `Liste de courses — ${recipe.title}\n${missingItems || "- Aucun ingrédient manquant"}`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(content)
        .then(() => window.alert("La liste des ingrédients manquants a été copiée."))
        .catch(() => window.alert(content));
    } else {
      window.alert(content);
    }
  };

  return (
    <div className="refrigerator-layout">
      <Sidebar />
      <div className="main-wrapper">
        <Navbar />
        <main className="main-content recipes-page">
          <div className="recipes-heading">
            <div>
              <p className="recipes-eyebrow">CUISINE INTELLIGENTE</p>
              <h1>Vos recettes <span>personnalisées</span></h1>
              <p className="recipes-subtitle">
                Des idées de repas adaptées à votre réfrigérateur et à votre profil nutritionnel.
              </p>
            </div>
            <button className="generate-recipes-btn" onClick={generateRecipes}>
              <span>✦</span> Générer 3 recettes
            </button>
          </div>

          <section className="recipes-recommendation-banner">
            <div className="recipes-banner-icon">✦</div>
            <div>
              <strong>Suggestions adaptées à votre inventaire</strong>
              <p>Les recettes présentées sont des exemples d'interface. La génération IA et le profil nutritionnel seront connectés ensuite.</p>
            </div>
            <span className="recipes-banner-count">3 recettes</span>
          </section>

          <div className="recipes-toolbar">
            <div>
              <h2>Recettes recommandées</h2>
              <p>{generated ? "Vos suggestions ont été actualisées (mode démonstration)." : "Découvrez des recettes à préparer avec vos ingrédients."}</p>
            </div>
            <div className="recipes-filters" aria-label="Filtrer les recettes">
              {["Toutes", "Petit-déjeuner", "Déjeuner", "Dîner"].map((category) => (
                <button
                  key={category}
                  className={selectedCategory === category ? "recipe-filter active" : "recipe-filter"}
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          <section className="recipes-grid">
            {filteredRecipes.map((recipe) => (
              <article className="recipe-card" key={recipe.id}>
                <div className={`recipe-card-visual recipe-visual-${recipe.id}`}>
                  <span className="recipe-emoji">{recipe.image}</span>
                  <span className="recipe-category">{recipe.category}</span>
                  <span className="recipe-match"><b>{recipe.score}%</b><small>Compatibilité</small></span>
                </div>
                <div className="recipe-card-body">
                  <h3>{recipe.title}</h3>
                  <p className="recipe-description">{recipe.description}</p>
                  <div className="recipe-meta">
                    <span>◷ {recipe.time} min</span>
                    <span>♙ {recipe.portions} portion{recipe.portions > 1 ? "s" : ""}</span>
                    <span>⚡ {recipe.calories} kcal</span>
                  </div>
                  <div className="recipe-availability">
                    <span className="availability-have">✓ {recipe.available.length} disponibles</span>
                    <span className="availability-missing">+ {recipe.missing.length} manquant</span>
                  </div>
                  <button className="recipe-details-btn" onClick={() => setSelectedRecipe(recipe)}>
                    Voir la fiche recette <span>→</span>
                  </button>
                </div>
              </article>
            ))}
          </section>

          {filteredRecipes.length === 0 && (
            <div className="recipes-empty">Aucune recette dans cette catégorie.</div>
          )}
        </main>
      </div>

      {selectedRecipe && (
        <div className="recipe-modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setSelectedRecipe(null);
        }}>
          <section className="recipe-modal" role="dialog" aria-modal="true" aria-labelledby="recipe-modal-title">
            <div className="recipe-modal-header">
              <div>
                <p className="recipes-eyebrow">FICHE RECETTE</p>
                <h2 id="recipe-modal-title">{selectedRecipe.title}</h2>
                <p>{selectedRecipe.time} min · {selectedRecipe.portions} portion{selectedRecipe.portions > 1 ? "s" : ""} · Score {selectedRecipe.score}%</p>
              </div>
              <button className="recipe-modal-close" onClick={() => setSelectedRecipe(null)} aria-label="Fermer">×</button>
            </div>

            <div className="recipe-modal-content">
              <div className="recipe-detail-section">
                <h3>Ingrédients nécessaires</h3>
                <div className="recipe-ingredient-list">
                  {selectedRecipe.ingredients.map((ingredient) => (
                    <div className="recipe-ingredient-row" key={ingredient.name}>
                      <span className={ingredient.available ? "ingredient-status available" : "ingredient-status missing"}>
                        {ingredient.available ? "✓" : "+"}
                      </span>
                      <span>{ingredient.name}</span>
                      <strong>{ingredient.quantity}</strong>
                      <small>{ingredient.available ? "Disponible" : "Manquant"}</small>
                    </div>
                  ))}
                </div>
              </div>

              <div className="recipe-detail-section">
                <h3>Informations nutritionnelles par portion</h3>
                <div className="recipe-nutrition-grid">
                  {nutritionLabels.map(([label, key, unit]) => (
                    <div className="recipe-nutrition-cell" key={key}>
                      <span>{label}</span>
                      <strong>{selectedRecipe[key]} <small>{unit}</small></strong>
                    </div>
                  ))}
                </div>
              </div>

              <div className="recipe-detail-two-columns">
                <div className="recipe-detail-section">
                  <h3>Ustensiles</h3>
                  <ul className="recipe-simple-list">
                    {selectedRecipe.utensils.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                </div>
                <div className="recipe-detail-section">
                  <h3>Substitutions proposées</h3>
                  {selectedRecipe.substitutions.map((item) => (
                    <p className="recipe-substitution" key={item.from}>
                      <strong>{item.from}</strong><span> peut être remplacé par </span><strong>{item.to}</strong>
                    </p>
                  ))}
                </div>
              </div>

              <div className="recipe-detail-section">
                <h3>Étapes de préparation</h3>
                <ol className="recipe-steps">
                  {selectedRecipe.steps.map((step, index) => <li key={index}><span>{index + 1}</span>{step}</li>)}
                </ol>
              </div>
            </div>

            <div className="recipe-modal-footer">
              <button className="recipe-secondary-btn" onClick={() => setSelectedRecipe(null)}>Fermer</button>
              <button className="recipe-primary-btn" onClick={() => createShoppingList(selectedRecipe)}>
                Créer la liste de courses
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};

export default Recipes;
