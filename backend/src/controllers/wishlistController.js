
const gifts = require("../data/gifts");

// Temporary in-memory wishlist storage
// Structure: userId -> array of gift IDs
const wishlists = new Map();

// Add a gift to wishlist
const addToWishlist = (req, res) => {
  const { userId, giftId } = req.body;

  if (!userId || giftId === undefined || giftId === null) {
    return res.status(400).json({
      success: false,
      message: "User ID and Gift ID are required",
    });
  }

  const parsedGiftId = Number(giftId);

  if (!Number.isInteger(parsedGiftId)) {
    return res.status(400).json({
      success: false,
      message: "Gift ID must be a valid number",
    });
  }

  const gift = gifts.find((item) => item.id === parsedGiftId);

  if (!gift) {
    return res.status(404).json({
      success: false,
      message: "Gift not found",
    });
  }

  const existingWishlist = wishlists.get(userId) || [];

  if (existingWishlist.includes(parsedGiftId)) {
    return res.status(200).json({
      success: true,
      message: "Gift is already in your wishlist",
      data: existingWishlist,
    });
  }

  const updatedWishlist = [...existingWishlist, parsedGiftId];

  wishlists.set(userId, updatedWishlist);

  return res.status(201).json({
    success: true,
    message: "Gift added to wishlist successfully",
    data: updatedWishlist,
  });
};

// Get user's wishlist
const getWishlist = (req, res) => {
  const { userId } = req.params;

  const savedGiftIds = wishlists.get(userId) || [];

  const savedGifts = gifts.filter((gift) =>
    savedGiftIds.includes(gift.id)
  );

  return res.status(200).json({
    success: true,
    count: savedGifts.length,
    data: savedGifts,
  });
};

// Remove a gift from wishlist
const removeFromWishlist = (req, res) => {
  const { userId, giftId } = req.params;

  const parsedGiftId = Number(giftId);

  if (!Number.isInteger(parsedGiftId)) {
    return res.status(400).json({
      success: false,
      message: "Gift ID must be a valid number",
    });
  }

  const existingWishlist = wishlists.get(userId) || [];

  if (!existingWishlist.includes(parsedGiftId)) {
    return res.status(404).json({
      success: false,
      message: "Gift not found in wishlist",
    });
  }

  const updatedWishlist = existingWishlist.filter(
    (id) => id !== parsedGiftId
  );

  wishlists.set(userId, updatedWishlist);

  return res.status(200).json({
    success: true,
    message: "Gift removed from wishlist successfully",
    data: updatedWishlist,
  });
};

module.exports = {
  addToWishlist,
  getWishlist,
  removeFromWishlist,
};
