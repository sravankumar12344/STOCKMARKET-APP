const User = require("../models/User");

const normalizeSymbol = (value) => String(value || "").trim().toUpperCase();

exports.getWatchlist = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select("watchlist");
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }
    return res.status(200).json({ watchlist: user.watchlist });
  } catch (error) {
    return next(error);
  }
};

exports.addToWatchlist = async (req, res, next) => {
  try {
    const symbol = normalizeSymbol(req.body.symbol);
    if (!symbol) {
      return res.status(400).json({ message: "Symbol is required." });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $addToSet: { watchlist: symbol } },
      { new: true, runValidators: true }
    ).select("watchlist");

    return res
      .status(200)
      .json({ message: "Symbol added to watchlist.", watchlist: user.watchlist });
  } catch (error) {
    return next(error);
  }
};

exports.removeFromWatchlist = async (req, res, next) => {
  try {
    const symbol = normalizeSymbol(req.params.symbol);
    if (!symbol) {
      return res.status(400).json({ message: "Symbol is required." });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $pull: { watchlist: symbol } },
      { new: true }
    ).select("watchlist");

    return res.status(200).json({
      message: "Symbol removed from watchlist.",
      watchlist: user.watchlist,
    });
  } catch (error) {
    return next(error);
  }
};

