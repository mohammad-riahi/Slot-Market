const prisma = require("../config/prisma");
const AppError = require("../utils/AppError");

const authorizeRoles = (...allowedRoles) => {
  return async (req, res, next) => {
    const user = await prisma.user.findUnique({
      where: {
        id: req.user.userId,
      },
      include: {
        company: true,
      },
    });

    if (!user) {
      throw new AppError("User not found", 401);
    }

    const userRoles = user.company.types;

    const hasPermission = allowedRoles.some((role) => userRoles.includes(role));

    if (!hasPermission) {
      throw new AppError("Access denied. Insufficient permissions.", 403);
    }

    req.user.roles = userRoles;

    next();
  };
};

module.exports = {
  authorizeRoles,
};
