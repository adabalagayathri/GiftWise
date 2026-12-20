
import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";

import {
  ArrowLeft,
  Heart,
  Gift,
  Sparkles,
  ExternalLink,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";

import {
  getRecommendations,
  discoverGiftsWithAI,
} from "../services/api";

import { useWishlist } from "../context/WishlistContext";

import "../App.css";

function Results() {
  const location = useLocation();
  const navigate = useNavigate();

  const preferences = location.state?.preferences;
  const aiPrompt = location.state?.aiPrompt;
  const mode = location.state?.mode || "normal";

  const { wishlist, toggleWishlist, isWishlisted } = useWishlist();

  const [recommendations, setRecommendations] = useState([]);
  const [understoodRequest, setUnderstoodRequest] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [errorCode, setErrorCode] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  // Search and filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [maxBudget, setMaxBudget] = useState("");
  const [sortOrder, setSortOrder] = useState("default");

  useEffect(() => {
    let isActive = true;

    const fetchRecommendations = async () => {
      try {
        setLoading(true);
        setError("");
        setErrorCode("");
        setRecommendations([]);
        setUnderstoodRequest("");

        let result;

        if (mode === "ai" && aiPrompt) {
          result = await discoverGiftsWithAI(aiPrompt);
        } else if (preferences) {
          result = await getRecommendations(preferences);
        } else {
          setError("No gift preferences were provided.");
          return;
        }

        if (isActive) {
          setRecommendations(result.data || []);
          setUnderstoodRequest(result.understoodRequest || "");
        }
      } catch (err) {
        if (isActive) {
          setError(err.message || "Unable to load gift recommendations.");
          setErrorCode(err.errorCode || "");
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    fetchRecommendations();

    return () => {
      isActive = false;
    };
  }, [preferences, aiPrompt, mode, retryCount]);

  const getAmazonUrl = (gift) =>
    `https://www.amazon.in/s?k=${encodeURIComponent(gift.name)}`;

  const getFlipkartUrl = (gift) =>
    `https://www.flipkart.com/search?q=${encodeURIComponent(gift.name)}`;

  const handleRetry = () => {
    setRetryCount((previous) => previous + 1);
  };

  // Get unique categories
  const categories = useMemo(() => {
    return [
      "All",
      ...new Set(
        recommendations
          .map((gift) => gift.category)
          .filter(Boolean)
      ),
    ];
  }, [recommendations]);

  // Search, filter and sort gifts
  const filteredGifts = useMemo(() => {
    let gifts = [...recommendations];

    if (searchTerm.trim()) {
      const search = searchTerm.toLowerCase();

      gifts = gifts.filter((gift) =>
        [
          gift.name,
          gift.description,
          gift.category,
        ]
          .filter(Boolean)
          .some((value) =>
            value.toLowerCase().includes(search)
          )
      );
    }

    if (selectedCategory !== "All") {
      gifts = gifts.filter(
        (gift) => gift.category === selectedCategory
      );
    }

    if (maxBudget !== "" && Number.isFinite(Number(maxBudget))) {
      gifts = gifts.filter(
        (gift) => Number(gift.price) <= Number(maxBudget)
      );
    }

    if (sortOrder === "low-high") {
      gifts.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortOrder === "high-low") {
      gifts.sort((a, b) => Number(b.price) - Number(a.price));
    }

    return gifts;
  }, [recommendations, searchTerm, selectedCategory, maxBudget, sortOrder]);

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedCategory("All");
    setMaxBudget("");
    setSortOrder("default");
  };

  if (mode === "ai" ? !aiPrompt : !preferences) {
    return (
      <div className="results-page">
        <div className="empty-results">
          <div className="empty-emoji">🎁</div>
          <h2>No gift request found</h2>
          <p>
            Please describe your gift requirements or choose your preferences.
          </p>
          <button
            className="primary-btn"
            onClick={() => navigate("/preferences")}
          >
            Discover Gifts
          </button>
        </div>
      </div>
    );
  }

  const isQuotaError = errorCode === "AI_QUOTA_EXCEEDED";

  return (
    <div className="results-page">
      <nav className="navbar">
        <Link className="logo" to="/">
          <span className="logo-icon">
            <Gift size={25} />
          </span>
          GiftWise
        </Link>

        <div className="results-nav-actions">
          <Link to="/wishlist" className="back-btn">
            <Heart size={17} />
            My Wishlist ({wishlist.length})
          </Link>

          <button
            className="back-btn"
            onClick={() => navigate("/preferences")}
          >
            <ArrowLeft size={17} />
            Discover More
          </button>
        </div>
      </nav>

      <main className="results-container">
        <div className="results-heading">
          <div className="tag">
            <Sparkles size={15} />
            {mode === "ai"
              ? "AI-POWERED GIFT DISCOVERY"
              : "YOUR PERSONALIZED GIFT IDEAS"}
          </div>

          <h1>
            {mode === "ai"
              ? <>Your AI-powered gifts are here!</>
              : <>We found something <span>special!</span></>}
          </h1>

          <p>
            {mode === "ai"
              ? "Gemini discovers gifts based on your description."
              : "Here are gifts matched to your preferences."}
          </p>
        </div>

        {mode === "ai" && (
          <div className="preference-summary">
            <h3><Sparkles size={17} /> Your AI request</h3>
            <p>{aiPrompt}</p>

            {understoodRequest && (
              <>
                <h4>What GiftWise understood</h4>
                <p>{understoodRequest}</p>
              </>
            )}
          </div>
        )}

        {mode !== "ai" && preferences && (
          <div className="preference-summary">
            <h3>Your preferences</h3>
            <p>
              {preferences.occasion} · For {preferences.relationship} ·{" "}
              {preferences.ageGroup}
            </p>
            <p>Interests: {preferences.interests?.join(", ")}</p>
            <p>
              Budget: Up to ₹
              {Number(preferences.budget).toLocaleString("en-IN")}
            </p>
          </div>
        )}

        <div className="wishlist-summary">
          <Heart size={19} color="#e75480" />
          <span>
            My Wishlist: <strong>{wishlist.length}</strong> gifts saved
          </span>
          <Link to="/wishlist" className="wishlist-view-link">
            View Wishlist
          </Link>
        </div>

        {loading && (
          <div className="empty-results">
            <div className="empty-emoji">✨</div>
            <h2>Finding your perfect gifts...</h2>
            <p>Please wait while GiftWise discovers thoughtful recommendations.</p>
          </div>
        )}

        {!loading && error && (
          <div className="empty-results">
            <div className="empty-emoji">{isQuotaError ? "⏳" : "⚠️"}</div>
            <h2>
              {isQuotaError
                ? "AI discovery limit reached"
                : "Unable to load recommendations"}
            </h2>
            <p>{error}</p>

            {isQuotaError && (
              <p>
                Don't worry! Your gift preferences are safe.
                Please try AI discovery again later.
              </p>
            )}

            {!isQuotaError && (
              <button className="primary-btn" onClick={handleRetry}>
                Try Again
              </button>
            )}

            <button
              className="primary-btn"
              onClick={() => navigate("/preferences")}
            >
              Explore Normal Recommendations
            </button>
          </div>
        )}

        {!loading && !error && (
          <>
            <div className="results-count">
              <h2>
                {mode === "ai" ? "AI Recommended Gifts" : "Recommended Gifts"}
              </h2>
              <span>{filteredGifts.length} gifts found</span>
            </div>

            {/* Search and filters */}
            {recommendations.length > 0 && (
              <section className="gift-filter-panel">
                <div className="gift-search-box">
                  <Search size={19} />
                  <input
                    type="text"
                    placeholder="Search gifts by name, category..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  {searchTerm && (
                    <button
                      type="button"
                      onClick={() => setSearchTerm("")}
                      aria-label="Clear search"
                    >
                      <X size={17} />
                    </button>
                  )}
                </div>

                <div className="gift-filter-controls">
                  <label>
                    <SlidersHorizontal size={16} />
                    Category
                    <select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                    >
                      {categories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    <span>Maximum budget (₹)</span>
                    <input
                      type="number"
                      min="0"
                      placeholder="Enter amount"
                      value={maxBudget}
                      onChange={(e) => setMaxBudget(e.target.value)}
                    />
                  </label>

                  <label>
                    <span>Sort by price</span>
                    <select
                      value={sortOrder}
                      onChange={(e) => setSortOrder(e.target.value)}
                    >
                      <option value="default">Default order</option>
                      <option value="low-high">Price: Low to High</option>
                      <option value="high-low">Price: High to Low</option>
                    </select>
                  </label>

                  <button
                    type="button"
                    className="clear-filters-btn"
                    onClick={clearFilters}
                  >
                    <X size={15} /> Clear filters
                  </button>
                </div>
              </section>
            )}

            {filteredGifts.length === 0 ? (
              <div className="empty-results">
                <div className="empty-emoji">🔎</div>
                <h2>No matching gifts found</h2>
                <p>Try changing your search or filters.</p>
                <button className="primary-btn" onClick={clearFilters}>
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="gift-grid">
                {filteredGifts.map((gift) => {
                  const saved = isWishlisted(gift.id);

                  return (
                    <article className="gift-card" key={gift.id}>
                      <div className="gift-card-image">
                        <span>{gift.emoji}</span>

                        <div className="match-badge">
                          {mode === "ai"
                            ? "✨ AI Pick"
                            : `${gift.matchScore ?? 0}% Match`}
                        </div>

                        <button
                          className="gift-heart"
                          type="button"
                          aria-label={
                            saved
                              ? `Remove ${gift.name} from wishlist`
                              : `Add ${gift.name} to wishlist`
                          }
                          title={saved ? "Remove from wishlist" : "Add to wishlist"}
                          onClick={async () => {
                            try {
                              await toggleWishlist(gift.id);
                            } catch (err) {
                              alert(err.message);
                            }
                          }}
                        >
                          <Heart
                            size={19}
                            fill={saved ? "#e75480" : "none"}
                            color={saved ? "#e75480" : "currentColor"}
                          />
                        </button>
                      </div>

                      <div className="gift-card-content">
                        <span className="gift-category">{gift.category}</span>
                        <h3>{gift.name}</h3>
                        <p>{gift.description}</p>

                        {mode === "ai" && gift.aiReason && (
                          <div className="ai-reason">
                            <Sparkles size={15} />
                            <span>{gift.aiReason}</span>
                          </div>
                        )}

                        {mode !== "ai" && (
                          <div className="gift-match-details">
                            {gift.matchedInterests?.length > 0
                              ? `Matches: ${gift.matchedInterests.join(", ")}`
                              : "Matches your preferences"}
                          </div>
                        )}

                        <div className="gift-card-bottom">
                          <strong>
                            ₹{Number(gift.price).toLocaleString("en-IN")}
                          </strong>
                          <span>Within budget ✓</span>
                        </div>

                        <div className="shopping-links">
                          {gift.productUrl ? (
                            <a
                              href={gift.productUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="buy-now-btn"
                            >
                              Buy Now <ExternalLink size={15} />
                            </a>
                          ) : (
                            <>
                              <a
                                href={getAmazonUrl(gift)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="buy-now-btn"
                              >
                                Find on Amazon <ExternalLink size={15} />
                              </a>
                              <a
                                href={getFlipkartUrl(gift)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="buy-now-btn flipkart-btn"
                              >
                                Find on Flipkart <ExternalLink size={15} />
                              </a>
                            </>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}

        <div className="results-footer">
          <button
            className="primary-btn"
            onClick={() => navigate("/preferences")}
          >
            Discover More Gifts
          </button>
        </div>
      </main>
    </div>
  );
}

export default Results;
