
import { Link } from "react-router-dom";

import {
  Heart,
  Gift,
  ArrowLeft,
  Trash2,
  ExternalLink,
} from "lucide-react";

import { useWishlist } from "../context/WishlistContext";

import "../App.css";

function Wishlist() {
  const {
    wishlist,
    loading,
    error,
    toggleWishlist,
  } = useWishlist();

  // Backend returns complete gift objects
  const savedGifts = wishlist;

  // Shopping search URLs
  const getAmazonUrl = (gift) =>
    `https://www.amazon.in/s?k=${encodeURIComponent(gift.name)}`;

  const getFlipkartUrl = (gift) =>
    `https://www.flipkart.com/search?q=${encodeURIComponent(gift.name)}`;

  // Remove gift from wishlist
  const handleRemove = async (giftId) => {
    try {
      await toggleWishlist(giftId);
    } catch (err) {
      alert(err.message || "Unable to remove gift from wishlist.");
    }
  };

  return (
    <div className="results-page">

      {/* Navigation Bar */}
      <nav className="navbar">
        <Link className="logo" to="/">
          <span className="logo-icon">
            <Gift size={25} />
          </span>
          GiftWise
        </Link>

        <Link to="/preferences" className="back-btn">
          <ArrowLeft size={17} />
          Discover More Gifts
        </Link>
      </nav>

      <main className="results-container">

        {/* Heading */}
        <div className="results-heading">
          <div className="tag">
            <Heart size={15} />
            YOUR SAVED GIFT COLLECTION
          </div>

          <h1>
            My <span>Wishlist ❤️</span>
          </h1>

          <p>
            All your favourite gift ideas in one place.
          </p>
        </div>

        {/* Saved Gifts Count */}
        <div className="results-count">
          <h2>Saved Gifts</h2>

          <span>
            {savedGifts.length} gifts saved
          </span>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="empty-results">
            <div className="empty-emoji">🎁</div>

            <h2>Loading your wishlist...</h2>

            <p>Please wait while we fetch your saved gifts.</p>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="empty-results">
            <div className="empty-emoji">⚠️</div>

            <h2>Unable to load wishlist</h2>

            <p>{error}</p>
          </div>
        )}

        {/* Empty Wishlist */}
        {!loading && !error && savedGifts.length === 0 && (
          <div className="empty-results">
            <div className="empty-emoji">💝</div>

            <h2>Your wishlist is empty!</h2>

            <p>
              You haven't saved any gifts yet.
              Explore recommendations and tap the heart
              to save your favourite gifts.
            </p>

            <Link to="/preferences" className="primary-btn">
              Explore Gifts
            </Link>
          </div>
        )}

        {/* Saved Gift Cards */}
        {!loading && !error && savedGifts.length > 0 && (
          <div className="gift-grid">
            {savedGifts.map((gift) => (
              <article className="gift-card" key={gift.id}>

                {/* Gift Image */}
                <div className="gift-card-image">
                  <span>{gift.emoji}</span>

                  <button
                    className="gift-heart"
                    type="button"
                    title="Remove from wishlist"
                    aria-label={`Remove ${gift.name} from wishlist`}
                    onClick={() => handleRemove(gift.id)}
                  >
                    <Heart
                      size={19}
                      fill="#e75480"
                      color="#e75480"
                    />
                  </button>
                </div>

                {/* Gift Details */}
                <div className="gift-card-content">

                  <span className="gift-category">
                    {gift.category}
                  </span>

                  <h3>{gift.name}</h3>

                  <p>{gift.description}</p>

                  {/* Price */}
                  <div className="gift-card-bottom">
                    <strong>
                      ₹{Number(gift.price).toLocaleString("en-IN")}
                    </strong>
                  </div>

                  {/* Shopping Links */}
                  <div className="shopping-links">

                    <a
                      href={getAmazonUrl(gift)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="buy-now-btn"
                    >
                      Find on Amazon
                      <ExternalLink size={15} />
                    </a>

                    <a
                      href={getFlipkartUrl(gift)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="buy-now-btn flipkart-btn"
                    >
                      Find on Flipkart
                      <ExternalLink size={15} />
                    </a>

                    <button
                      className="remove-wishlist-btn"
                      type="button"
                      onClick={() => handleRemove(gift.id)}
                    >
                      <Trash2 size={15} />
                      Remove from Wishlist
                    </button>

                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="results-footer">
          <Link to="/preferences" className="primary-btn">
            Discover More Gifts
          </Link>
        </div>

      </main>
    </div>
  );
}

export default Wishlist;
