const express = require("express");
const {
  createTransaction,
  getMyTransactions,
  getPendingTransactions,
  reviewTransaction,
} = require("../controllers/transactionController");
const { protect } = require("../middleware/authMiddleware");
const { requireAdmin } = require("../middleware/adminMiddleware");

const router = express.Router();

router.use(protect);

router.post("/", createTransaction);
router.get("/me", getMyTransactions);
router.get("/admin/pending", requireAdmin, getPendingTransactions);
router.patch("/admin/:id/review", requireAdmin, reviewTransaction);

module.exports = router;

