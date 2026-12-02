const prisma = require("../config/prisma");
const AppError = require("../utils/AppError");

const getVoyages = async (userId, filters = {}) => {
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

  const voyages = await prisma.voyage.findMany({
    where: {
      vessel: {
        companyId: user.companyId,
      },
      ...filters,
    },
    include: {
      vessel: {
        select: {
          name: true,
        },
      },
    },
  });

  return voyages;
};

const getVoyageById = async (id, userId) => {
  const voyage = await prisma.voyage.findFirst({
    where: {
      id,
      vessel: {
        company: {
          users: {
            some: {
              id: userId,
            },
          },
        },
      },
    },
    include: {
      vessel: {
        select: {
          name: true,
        },
      },
    },
  });

  if (!voyage) {
    throw new AppError("Voyage not found", 404);
  }

  return voyage;
};

const createVoyage = async (data, userId) => {
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
    include: {
      company: true,
    },
  });

  if (!user) {
    throw new AppError("User not found", 404);
  }

  if (!user.company.types.includes("FEEDER")) {
    throw new AppError("Access denied", 403);
  }

  const vessel = await prisma.vessel.findUnique({
    where: {
      id: data.vesselId,
    },
  });

  if (!vessel) {
    throw new AppError("Vessel not found", 404);
  }

  if (user.companyId !== vessel.companyId) {
    throw new AppError("Access denied", 403);
  }

  const newVoyage = await prisma.voyage.create({
    data: {
      voyageNumber: data.voyageNumber,
      origin: data.origin,
      destination: data.destination,
      departureDate: new Date(data.departureDate),
      estimatedTimeOfArrival: new Date(data.estimatedTimeOfArrival),
      vessel: {
        connect: {
          id: data.vesselId,
        },
      },
    },
    include: {
      vessel: {
        select: {
          name: true,
        },
      },
    },
  });

  return newVoyage;
};

module.exports = {
  getVoyages,
  getVoyageById,
  createVoyage,
};
