
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  addToWishlist,
  getWishlist,
  removeFromWishlist,
} from "../services/api";

const WishlistContext = createContext(null);

// Temporary demo user ID.
// Later, replace this with the authenticated user's ID.
const USER_ID = "user001";

export function WishlistProvider({ children }) {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load wishlist from backend when application starts
  useEffect(() => {
    let active = true;

    const loadWishlist = async () => {
      try {
        setLoading(true);

        const result = await getWishlist(USER_ID);

        if (active) {
          setWishlist(result.data || []);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(err.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadWishlist();

    return () => {
      active = false;
    };
  }, []);

  // Add or remove a gift through backend APIs
  const toggleWishlist = async (giftId) => {
    const alreadySaved = wishlist.some(
      (gift) => gift.id === giftId
    );

    try {
      setError("");

      if (alreadySaved) {
        await removeFromWishlist(USER_ID, giftId);

        setWishlist((previous) =>
          previous.filter((gift) => gift.id !== giftId)
        );
      } else {
        const result = await addToWishlist(USER_ID, giftId);

        // Fetch the updated wishlist to get complete gift details
        const updated = await getWishlist(USER_ID);

        setWishlist(updated.data || []);
      }
    } catch (err) {
      setError(err.message || "Unable to update wishlist");
      throw err;
    }
  };

  const isWishlisted = (giftId) =>
    wishlist.some((gift) => gift.id === giftId);

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        loading,
        error,
        toggleWishlist,
        isWishlisted,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);

  if (!context) {
    throw new Error(
      "useWishlist must be used inside WishlistProvider"
    );
  }

  return context;
}
