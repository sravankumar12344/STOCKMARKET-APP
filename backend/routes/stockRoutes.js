const express = require("express");
const {
  searchStockBySymbol,
  getStockHistory,
} = require("../controllers/stockController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/search/:symbol", protect, searchStockBySymbol);
router.get("/history/:symbol", protect, getStockHistory);

module.exports = router;
