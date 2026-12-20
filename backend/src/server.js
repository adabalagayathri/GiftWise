
const express = require("express");
const cors = require("cors");
require("dotenv").config();

// Import existing routes
const giftRoutes = require("./routes/giftRoutes");
const wishlistRoutes = require("./routes/wishlistRoutes");
const recommendRoutes = require("./routes/recommendRoutes");

// Import new AI route
const aiRoutes = require("./routes/aiRoutes");

const app = express();

const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Welcome route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to GiftWise API!",
    status: "Backend is running successfully",
  });
});

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "GiftWise backend is healthy",
  });
});

// Gift catalog API
app.use("/api/gifts", giftRoutes);

// Wishlist API
app.use("/api/wishlist", wishlistRoutes);

// Recommendation API
app.use("/api/recommend", recommendRoutes);

// AI Gift Discovery API
app.use("/api/ai-discover", aiRoutes);

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found",
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Server Error:", err.message);

  res.status(500).json({
    success: false,
    message: "Something went wrong on the server.",
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`GiftWise backend running at http://localhost:${PORT}`);
});
