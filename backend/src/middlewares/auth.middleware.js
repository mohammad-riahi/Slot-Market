const jwt = require("jsonwebtoken");
const AppError = require("../utils/AppError");

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(new AppError("Access denied. No valid token provided.", 401));
  }

  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
  }

  const token = authHeader.split(" ")[1];

  jwt.verify(token, process.env.JWT_SECRET, (error, decoded) => {
    if (error) {
      return next(new AppError("Invalid or expired token.", 401));
    }

    req.user = decoded;

    next();
  });
};

module.exports = {
  authenticateToken,
};
بر;
