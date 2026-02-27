const jwt = require("jsonwebtoken");
const User = require("../models/User");

const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : null;

    if (!token) {
      return res.status(401).json({ message: "Authentication required." });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("_id role email");

    if (!user) {
      return res.status(401).json({ message: "Invalid token user." });
    }

    req.user = {
      id: user._id.toString(),
      role: user.role,
      email: user.email,
    };
    return next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token." });
  }
};

const authorizeRoles = (...roles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: "Authentication required." });
  }
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ message: "Access denied for this role." });
  }
  return next();
};

exports.verifyToken = verifyToken;
exports.protect = verifyToken;
exports.authorizeRoles = authorizeRoles;
