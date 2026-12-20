
const express = require("express");
const router = express.Router();

const { discoverGifts } = require("../controllers/aiController");

router.post("/", discoverGifts);

module.exports = router;
