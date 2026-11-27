const prisma = require("../config/prisma");

const authorizeRoles = (...allowedRoles) => {
  return async (req, res, next) => {
    try {
      const user = await prisma.user.findUnique({
        where: {
          id: req.user.userId,
        },
        include: {
          company: true,
        },
      });

      if (!user) {
        return res.status(401).json({
          success: false,
          message: "User not found.",
        });
      }
      // checking if user role exists in allowed roles
      const userInclude = allowedRoles.includes(user.company.type);
      if (!userInclude) {
        return res.status(403).json({
          success: false,
          message: "Access denied. Insufficient permissions.",
        });
      }
      //setting user role equal to type of company it is related to
      req.user.role = user.company.type;
      next();
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal server error.",
      });
    }
  };
};

module.exports = {
  authorizeRoles,
};
