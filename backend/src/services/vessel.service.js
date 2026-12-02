const prisma = require("../config/prisma");
const AppError = require("../utils/AppError");

const getAllVessels = async (userId) => {
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: {
      companyId: true,
    },
  });

  if (!user) {
    throw new AppError("User not found", 404);
  }

  const vessels = await prisma.vessel.findMany({
    where: {
      companyId: user.companyId,
    },
  });

  return vessels;
};

module.exports = { getAllVessels };
