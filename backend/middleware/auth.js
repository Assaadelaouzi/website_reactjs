/**
 * Authentication Middleware
 */

const jwt = require("jsonwebtoken");

const SECRET_KEY = process.env.SECRET_KEY;

if (!SECRET_KEY) {
  throw new Error("❌ SECRET_KEY is not defined in environment variables");
}

/**
 * JWT Authentication Middleware
 */
const authMiddleware = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // "Bearer <token>"

  if (!token) {
    return res.status(401).json({
      message: "Access denied. No token provided.",
    });
  }

  try {
    const user = jwt.verify(token, SECRET_KEY);

    req.user = user; // ✅ attach user to request
    next();
  } catch (err) {
    const message =
      err.name === "TokenExpiredError"
        ? "Token expired"
        : "Invalid token";

    return res.status(401).json({ message });
  }
};

/**
 * Role-based access middleware (separate!)
 */
const requireRole = (role) => {
  return (req, res, next) => {
    if (!req.user || req.user.role !== role) {
      return res.status(403).json({
        message: "Forbidden: insufficient rights",
      });
    }
    next();
  };
};

module.exports = { authMiddleware, requireRole };

