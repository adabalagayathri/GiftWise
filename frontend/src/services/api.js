
const API_BASE_URL = `${
  (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "")
}/api`;

// Common API request handler
const apiRequest = async (endpoint, options = {}) => {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    const result = await response.json();

    if (!response.ok) {
  const error = new Error(
    result.message || "Something went wrong with the API request"
  );

  error.status = response.status;
  error.errorCode = result.errorCode || "";

  throw error;
}

    return result;
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        "Unable to connect to GiftWise backend. Please check whether the backend server is running."
      );
    }

    throw error;
  }
};

// ==========================================
// GIFT CATALOG APIs
// ==========================================

// Get all gifts
export const getAllGifts = async () => {
  return apiRequest("/gifts");
};

// Get a single gift by ID
export const getGiftById = async (giftId) => {
  return apiRequest(`/gifts/${encodeURIComponent(giftId)}`);
};

// ==========================================
// RECOMMENDATION API
// ==========================================

// Get personalized gift recommendations
export const getRecommendations = async (preferences) => {
  return apiRequest("/recommend", {
    method: "POST",
    body: JSON.stringify(preferences),
  });
};

// ==========================================
// WISHLIST APIs
// ==========================================

// Add a gift to wishlist
export const addToWishlist = async (userId, giftId) => {
  return apiRequest("/wishlist", {
    method: "POST",
    body: JSON.stringify({
      userId,
      giftId,
    }),
  });
};

// Get a user's wishlist
export const getWishlist = async (userId) => {
  return apiRequest(`/wishlist/${encodeURIComponent(userId)}`);
};

// Remove a gift from wishlist
export const removeFromWishlist = async (userId, giftId) => {
  return apiRequest(
    `/wishlist/${encodeURIComponent(userId)}/${encodeURIComponent(giftId)}`,
    {
      method: "DELETE",
    }
  );
};
// ==========================================
// AI GIFT DISCOVERY API
// ==========================================

// Discover gifts using Gemini AI
export const discoverGiftsWithAI = async (prompt) => {
  return apiRequest("/ai-discover", {
    method: "POST",
    body: JSON.stringify({ prompt }),
  });
};