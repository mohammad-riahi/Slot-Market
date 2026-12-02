const prisma = require("../config/prisma");
const AppError = require("../utils/AppError");

const authorizeCompanyAdmin = async (req, res, next) => {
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

  if (user.company.adminId !== user.id) {
    throw new AppError("Access denied. Company admin only.", 403);
  }

  next();
};

module.exports = { authorizeCompanyAdmin };
