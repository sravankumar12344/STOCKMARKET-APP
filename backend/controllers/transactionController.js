const Transaction = require("../models/Transaction");
const User = require("../models/User");

const normalizeSymbol = (value) => String(value || "").trim().toUpperCase();
const normalizeType = (value) => String(value || "").trim().toLowerCase();
const normalizeDecision = (value) => String(value || "").trim().toLowerCase();

const createPendingTransaction = async ({ userId, stockSymbol, type, quantity, price }) => {
  return Transaction.create({
    userId,
    stockSymbol,
    type,
    quantity,
    price,
    status: "pending",
  });
};

exports.submitBuyRequest = async (req, res, next) => {
  try {
    const stockSymbol = normalizeSymbol(req.body.stockSymbol || req.body.symbol);
    const quantity = Number(req.body.quantity);
    const price = Number(req.body.price);

    if (!stockSymbol || quantity <= 0 || price <= 0) {
      return res.status(400).json({
        message: "Valid stockSymbol, quantity, and price are required.",
      });
    }

    const transaction = await createPendingTransaction({
      userId: req.user.id,
      stockSymbol,
      type: "buy",
      quantity,
      price,
    });

    return res.status(201).json({
      message: "Buy request submitted successfully and is pending admin approval.",
      transaction,
    });
  } catch (error) {
    return next(error);
  }
};

exports.submitSellRequest = async (req, res, next) => {
  try {
    const stockSymbol = normalizeSymbol(req.body.stockSymbol || req.body.symbol);
    const quantity = Number(req.body.quantity);
    const price = Number(req.body.price);

    if (!stockSymbol || quantity <= 0 || price <= 0) {
      return res.status(400).json({
        message: "Valid stockSymbol, quantity, and price are required.",
      });
    }

    const transaction = await createPendingTransaction({
      userId: req.user.id,
      stockSymbol,
      type: "sell",
      quantity,
      price,
    });

    return res.status(201).json({
      message: "Sell request submitted successfully and is pending admin approval.",
      transaction,
    });
  } catch (error) {
    return next(error);
  }
};

exports.createTransaction = async (req, res, next) => {
  try {
    const type = normalizeType(req.body.type);
    if (type === "buy") {
      return exports.submitBuyRequest(req, res, next);
    }
    if (type === "sell") {
      return exports.submitSellRequest(req, res, next);
    }
    return res.status(400).json({ message: "Type must be either buy or sell." });
  } catch (error) {
    return next(error);
  }
};

exports.getMyTransactions = async (req, res, next) => {
  try {
    const transactions = await Transaction.find({ userId: req.user.id }).sort({
      createdAt: -1,
    });
    return res.status(200).json({ transactions });
  } catch (error) {
    return next(error);
  }
};

exports.getPendingTransactions = async (req, res, next) => {
  try {
    const transactions = await Transaction.find({ status: "pending" })
      .populate("userId", "username email role")
      .sort({ createdAt: 1 });

    return res.status(200).json({ transactions });
  } catch (error) {
    return next(error);
  }
};

exports.approveTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findById(req.params.id);
    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found." });
    }
    if (transaction.status !== "pending") {
      return res
        .status(409)
        .json({ message: "Only pending transactions can be approved." });
    }

    const user = await User.findById(transaction.userId);
    if (!user) {
      return res.status(404).json({ message: "User not found for this transaction." });
    }

    const amount = Number(transaction.quantity) * Number(transaction.price);

    if (transaction.type === "buy") {
      if (Number(user.cashBalance || 0) < amount) {
        return res.status(400).json({
          message: "Insufficient balance. Cannot approve buy transaction.",
        });
      }
      user.cashBalance = Number((Number(user.cashBalance || 0) - amount).toFixed(2));
    } else if (transaction.type === "sell") {
      user.cashBalance = Number((Number(user.cashBalance || 0) + amount).toFixed(2));
    }

    transaction.status = "approved";
    await Promise.all([transaction.save(), user.save()]);

    return res
      .status(200)
      .json({ message: "Transaction approved successfully.", transaction });
  } catch (error) {
    return next(error);
  }
};

exports.rejectTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findById(req.params.id);
    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found." });
    }
    if (transaction.status !== "pending") {
      return res
        .status(409)
        .json({ message: "Only pending transactions can be rejected." });
    }

    transaction.status = "rejected";
    await transaction.save();

    return res
      .status(200)
      .json({ message: "Transaction rejected successfully.", transaction });
  } catch (error) {
    return next(error);
  }
};

exports.reviewTransaction = async (req, res, next) => {
  const decision = normalizeDecision(req.body.decision);
  if (decision === "approve") {
    return exports.approveTransaction(req, res, next);
  }
  if (decision === "reject") {
    return exports.rejectTransaction(req, res, next);
  }
  return res.status(400).json({ message: "Decision must be approve or reject." });
};
