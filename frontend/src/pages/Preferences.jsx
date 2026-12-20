
import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import {
  Gift,
  ArrowLeft,
  Sparkles,
  SlidersHorizontal,
} from "lucide-react";

import "../App.css";

function Preferences() {
  const navigate = useNavigate();
  const location = useLocation();

  const selectedCategory = location.state?.category || "";

  const categorySettings = {
    Birthday: { occasion: "Birthday", relationship: "" },
    Anniversary: { occasion: "Anniversary", relationship: "" },
    Festive: { occasion: "Festival", relationship: "" },
    "For Friends": { occasion: "Birthday", relationship: "Friend" },
    "For Family": { occasion: "Birthday", relationship: "" },
    "Just Because": { occasion: "Just Because", relationship: "" },
  };

  const initialSettings = categorySettings[selectedCategory] || {};

  const [activeTab, setActiveTab] = useState(
    selectedCategory ? "manual" : "ai"
  );

  const [aiPrompt, setAiPrompt] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");

  const [form, setForm] = useState({
    occasion: initialSettings.occasion || "Birthday",
    relationship: initialSettings.relationship || "",
    ageGroup: "",
    interests: [],
    budget: "1000",
  });

  const interestOptions = [
    "Technology",
    "Fashion",
    "Books",
    "Gaming",
    "Art",
    "Travel",
    "Fitness",
    "Beauty",
    "Food",
    "Music",
    "Customization",
    "Nature & Gardening",
    "Home Decor",
  ];

  function updateField(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function toggleInterest(interest) {
    setForm((previous) => ({
      ...previous,
      interests: previous.interests.includes(interest)
        ? previous.interests.filter((item) => item !== interest)
        : [...previous.interests, interest],
    }));
  }

  function handleAISubmit(event) {
    event.preventDefault();

    if (!aiPrompt.trim()) {
      setAiError("Please describe the gift you are looking for.");
      return;
    }

    setAiError("");
    setAiLoading(true);

    navigate("/results", {
      state: {
        aiPrompt: aiPrompt.trim(),
        mode: "ai",
      },
    });
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (
      !form.occasion ||
      !form.relationship ||
      !form.ageGroup ||
      form.interests.length === 0
    ) {
      alert(
        "Please complete all preferences and select at least one interest."
      );
      return;
    }

    navigate("/results", {
      state: {
        preferences: form,
        mode: "normal",
      },
    });
  }

  return (
    <div className="preferences-page">
      <nav className="navbar">
        <Link className="logo" to="/">
          <span className="logo-icon">
            <Gift size={25} />
          </span>
          GiftWise
        </Link>

        <button
          className="back-btn"
          type="button"
          onClick={() => navigate("/")}
        >
          <ArrowLeft size={17} />
          Back to Home
        </button>
      </nav>

      <section className="preferences-container">
        <div className="preferences-heading">
          <div className="tag">
            <Sparkles size={15} />
            PERSONALIZED GIFT DISCOVERY
          </div>

          <h1>
            Let's find something <span>special.</span>
          </h1>

          <p>
            {selectedCategory
              ? `Let's discover the perfect gift for ${selectedCategory}.`
              : "Discover thoughtful gifts with AI or choose your preferences manually."}
          </p>
        </div>

        <div className="discovery-tabs">
          <button
            type="button"
            className={activeTab === "ai" ? "active" : ""}
            onClick={() => {
              setActiveTab("ai");
              setAiError("");
            }}
          >
            <Sparkles size={17} />
            AI Discovery
          </button>

          <button
            type="button"
            className={activeTab === "manual" ? "active" : ""}
            onClick={() => setActiveTab("manual")}
          >
            <SlidersHorizontal size={17} />
            Smart Preferences
          </button>
        </div>

        {activeTab === "ai" && (
          <form
            className="preferences-form"
            onSubmit={handleAISubmit}
          >
            <div className="form-group">
              <label htmlFor="aiPrompt">
                Describe the gift you're looking for
              </label>

              <p className="form-hint">
                Tell us about the recipient, occasion, interests and budget.
              </p>

              <textarea
                id="aiPrompt"
                value={aiPrompt}
                onChange={(event) => {
                  setAiPrompt(event.target.value);
                  setAiError("");
                }}
                placeholder="Example: I want a meaningful birthday gift for my father who loves music. My budget is ₹2000."
                rows={5}
                maxLength={1000}
                required
              />

              <p className="form-hint">
                {aiPrompt.length}/1000 characters
              </p>
            </div>

            {aiError && (
              <p className="form-error" role="alert">
                {aiError}
              </p>
            )}

            <button
              type="submit"
              className="primary-btn submit-btn"
              disabled={aiLoading}
            >
              {aiLoading ? "Finding Gifts..." : "Discover Gifts with AI"}
              <Sparkles size={18} />
            </button>
          </form>
        )}

        {activeTab === "manual" && (
          <form
            className="preferences-form"
            onSubmit={handleSubmit}
          >
            <div className="form-group">
              <label htmlFor="occasion">
                1. What's the occasion?
              </label>

              <select
                id="occasion"
                name="occasion"
                value={form.occasion}
                onChange={updateField}
              >
                <option>Birthday</option>
                <option>Anniversary</option>
                <option>Wedding</option>
                <option>Graduation</option>
                <option>Festival</option>
                <option>Just Because</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="relationship">
                2. Who are you buying a gift for?
              </label>

              <select
                id="relationship"
                name="relationship"
                value={form.relationship}
                onChange={updateField}
                required
              >
                <option value="">Select relationship</option>
                <option>Friend</option>
                <option>Mother</option>
                <option>Father</option>
                <option>Sibling</option>
                <option>Partner</option>
                <option>Colleague</option>
                <option>Other</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="ageGroup">
                3. What's their age group?
              </label>

              <select
                id="ageGroup"
                name="ageGroup"
                value={form.ageGroup}
                onChange={updateField}
                required
              >
                <option value="">Select age group</option>
                <option>Child (Below 13)</option>
                <option>Teen (13–19)</option>
                <option>Young Adult (20–30)</option>
                <option>Adult (31–50)</option>
                <option>Senior (Above 50)</option>
              </select>
            </div>

            <div className="form-group">
              <label>4. What are their interests?</label>

              <p className="form-hint">
                Select one or more interests.
              </p>

              <div className="interest-grid">
                {interestOptions.map((interest) => (
                  <button
                    type="button"
                    key={interest}
                    className={`interest-chip ${
                      form.interests.includes(interest)
                        ? "selected"
                        : ""
                    }`}
                    onClick={() => toggleInterest(interest)}
                    aria-pressed={form.interests.includes(interest)}
                  >
                    {form.interests.includes(interest) ? "✓ " : "+ "}
                    {interest}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="budget">
                5. What's your budget?
              </label>

              <select
                id="budget"
                name="budget"
                value={form.budget}
                onChange={updateField}
              >
                <option value="500">Under ₹500</option>
                <option value="1000">₹500 – ₹1,000</option>
                <option value="2000">₹1,000 – ₹2,000</option>
                <option value="5000">₹2,000 – ₹5,000</option>
                <option value="10000">₹5,000 – ₹10,000</option>
                <option value="20000">Above ₹10,000</option>
              </select>
            </div>

            <button
              type="submit"
              className="primary-btn submit-btn"
            >
              Find My Gifts
              <Sparkles size={18} />
            </button>
          </form>
        )}
      </section>
    </div>
  );
}

export default Preferences;
