const gifts = require("../data/gifts");

// Get all gifts
const getAllGifts = (req, res) => {
  res.status(200).json({
    success: true,
    count: gifts.length,
    data: gifts,
  });
};

// Get a single gift by ID
const getGiftById = (req, res) => {
  const giftId = Number(req.params.id);

  const gift = gifts.find((item) => item.id === giftId);

  if (!gift) {
    return res.status(404).json({
      success: false,
      message: "Gift not found",
    });
  }

  res.status(200).json({
    success: true,
    data: gift,
  });
};

module.exports = {
  getAllGifts,
  getGiftById,
};