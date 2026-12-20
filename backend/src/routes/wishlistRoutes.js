
const express = require("express");

const {
  addToWishlist,
  getWishlist,
  removeFromWishlist,
} = require("../controllers/wishlistController");

const router = express.Router();

// Add a gift
router.post("/", addToWishlist);

// Get user's wishlist
router.get("/:userId", getWishlist);

// Remove a gift
router.delete("/:userId/:giftId", removeFromWishlist);

module.exports = router;
