const prisma = require("../config/prisma");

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
    throw new Error("USER_NOT_FOUND");
  }

  const vessel = await prisma.vessel.findMany({
    where: {
      companyId: user.companyId,
    },
  });

  return vessel;
};

module.exports = { getAllVessels };
