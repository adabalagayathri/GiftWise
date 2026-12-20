
import { Link, useNavigate } from "react-router-dom";

import {
  Gift,
  Heart,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Wallet,
  Users,
  Sun,
  Moon,
} from "lucide-react";

import { useTheme } from "./context/ThemeContext.jsx";
import AwsInsightsPanel from "./components/AwsInsightsPanel.jsx";

import "./App.css";

function App() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const categories = [
    { name: "Birthday", emoji: "🎂" },
    { name: "Anniversary", emoji: "💑" },
    { name: "Festive", emoji: "🎄" },
    { name: "For Friends", emoji: "🫂" },
    { name: "For Family", emoji: "❤️" },
    { name: "Just Because", emoji: "🌷" },
  ];

  function handleCategoryClick(category) {
    navigate("/preferences", {
      state: {
        category: category.name,
      },
    });
  }

  return (
    <div className="app">

      {/* Navigation Bar */}
      <nav className="navbar">

        <Link className="logo" to="/">
          <span className="logo-icon">
            <Gift size={25} />
          </span>
          GiftWise
        </Link>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#categories">Occasions</a>
          <a href="#about">About</a>
        </div>

        <div className="nav-actions">

          <button
            className="theme-toggle"
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
          >
            {theme === "light" ? (
              <>
                <Moon size={18} />
                Dark Mode
              </>
            ) : (
              <>
                <Sun size={18} />
                Light Mode
              </>
            )}
          </button>

          <button
            className="wishlist-btn"
            type="button"
            onClick={() => navigate("/wishlist")}
          >
            <Heart size={18} />
            Wishlist
          </button>

        </div>

      </nav>

      <main>

        {/* Hero Section */}
        <section className="hero" id="home">

          <div className="hero-content">

            <div className="tag">
              <Sparkles size={16} />
              AI-POWERED GIFT DISCOVERY
            </div>

            <h1>
              Make every gift
              <br />
              <span>meaningful.</span>
            </h1>

            <p>
              Find thoughtful gifts for the people you love.
              Tell us a little about them, and let AI help
              you discover something special.
            </p>

            <Link to="/preferences" className="primary-btn">
              Find the perfect gift
              <ArrowRight size={19} />
            </Link>

            <div className="trust">
              <ShieldCheck size={17} />
              Thoughtful ideas. Personalized just for you.
            </div>

          </div>

          <div className="hero-visual">

            <div className="gift-circle">
              <div className="gift-emoji">🎁</div>
              <div className="floating-heart">💝</div>
              <div className="floating-star">✨</div>
            </div>

            <div className="visual-caption">
              <Sparkles size={16} />
              A little magic in every gift
            </div>

          </div>

        </section>

        {/* Occasion Categories */}
        <section className="categories" id="categories">

          <div className="section-heading">

            <span>EXPLORE BY OCCASION</span>

            <h2>What's the celebration?</h2>

            <p>
              Choose an occasion to start discovering gifts.
            </p>

          </div>

          <div className="category-grid">

            {categories.map((category) => (

              <button
                className="category-card"
                key={category.name}
                type="button"
                onClick={() => handleCategoryClick(category)}
              >

                <span>{category.emoji}</span>

                <strong>{category.name}</strong>

                <ArrowRight size={16} />

              </button>

            ))}

          </div>

        </section>

        {/* Features Section */}
        <section className="features" id="about">

          <div className="feature">

            <Sparkles />

            <h3>AI-Powered Ideas</h3>

            <p>
              Discover gifts matched to someone's personality.
            </p>

          </div>

          <div className="feature">

            <Wallet />

            <h3>Every Budget</h3>

            <p>
              Find thoughtful gifts within your price range.
            </p>

          </div>

          <div className="feature">

            <Users />

            <h3>Made for Everyone</h3>

            <p>
              Personalized suggestions for everyone you love.
            </p>

          </div>

        </section>

        {/* AWS Cloudscape Insights */}
        <AwsInsightsPanel />

      </main>

      {/* Footer */}
      <footer>

        <Gift size={19} />

        <span>
          GiftWise © 2026 · Made with love ❤️
        </span>

      </footer>

    </div>
  );
}

export default App;
