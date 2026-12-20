
const express = require("express");

const {
  recommendGifts,
} = require("../controllers/recommendController");

const router = express.Router();

// Generate personalized gift recommendations
router.post("/", recommendGifts);

module.exports = router;
