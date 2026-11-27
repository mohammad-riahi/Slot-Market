const prisma = require("../config/prisma");

const getAllVoyages = async (userId) => {
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: { companyId: true },
  });

  if (!user) {
    throw new Error("USER_NOT_FOUND");
  }

  const voyages = await prisma.voyage.findMany({
    where: {
      vessel: {
        companyId: user.companyId,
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

  return voyages;
};

const getVoyageById = async (id) => {
  const voyage = await prisma.voyage.findUnique({
    where: {
      id: id,
    },
    include: {
      vessel: {
        select: {
          name: true,
        },
      },
    },
  });

  return voyage;
};

const searchVoyages = async (filters) => {
  const voyages = await prisma.voyage.findMany({
    where: filters,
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
    throw new Error("USER_NOT_FOUND");
  }
  if (user.company.type !== "FEEDER") {
    throw new Error("ACCESS_DENIED");
  }

  const vessel = await prisma.vessel.findUnique({
    where: {
      id: data.vesselId,
    },
  });

  if (!vessel) {
    throw new Error("VESSEL_NOT_FOUND");
  }

  if (user.companyId !== vessel.companyId) {
    throw new Error("ACCESS_DENIED");
  }

  // entering voyage in db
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
  getAllVoyages,
  getVoyageById,
  searchVoyages,
  createVoyage,
};
