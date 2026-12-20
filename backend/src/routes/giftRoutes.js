const express = require("express");

const {
  getAllGifts,
  getGiftById,
} = require("../controllers/giftController");

const router = express.Router();

// GET all gifts
router.get("/", getAllGifts);

// GET gift by ID
router.get("/:id", getGiftById);

module.exports = router;