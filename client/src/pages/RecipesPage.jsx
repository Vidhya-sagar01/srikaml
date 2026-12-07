import { ArrowRight, ChefHat, Clock, Wheat } from 'lucide-react';
import { RECIPES } from '../data/siteData';
import './RecipesPage.css';

export default function RecipesPage() {
  return (
    <div className="recipe-showcase">
      <header className="recipe-showcase-header">
        <div className="recipe-header-emblem"><ChefHat size={40} aria-hidden="true" /></div>
        <h1>Delicious <span>Recipes</span></h1>
        <p>Tasty, Wholesome Dishes Made With Shri Kamal Products</p>
      </header>

      <section className="recipe-showcase-grid" aria-label="Recipes">
        {RECIPES.map(({ name, image, prepTime, ingredient, description, steps }) => (
          <article className="recipe-showcase-card" key={name}>
            <div className="recipe-showcase-photo">
              <img src={image} alt={name} width="900" height="450" />
            </div>
            <div className="recipe-showcase-content">
              <div className="recipe-showcase-title">
                <h2>{name}</h2>
                <span><Clock size={20} aria-hidden="true" /> {prepTime}</span>
              </div>
              <p className="recipe-ingredient">Key Ingredient: {ingredient}</p>
              <p>{description}</p>
              <details className="recipe-method">
                <summary>
                  <span className="recipe-read-label">Read More</span>
                  <span className="recipe-close-label">Read Less</span>
                  <span className="recipe-visually-hidden"> about {name}</span>
                  <ArrowRight size={18} aria-hidden="true" />
                </summary>
                <p>{steps}</p>
              </details>
              <Wheat className="recipe-corner-wheat" aria-hidden="true" />
            </div>
          </article>
        ))}
      </section>

      <p className="recipe-signoff"><Wheat size={23} aria-hidden="true" /> Good Food <b>•</b> Good Health <b>•</b> Happy Life</p>
    </div>
  );
}
