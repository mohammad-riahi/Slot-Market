const prisma = require("../config/prisma");
const AppError = require("../utils/AppError");

const getAllOffers = async (search = "") => {
  const offers = await prisma.slotOffer.findMany({
    where: search
      ? {
          OR: [
            {
              voyage: {
                voyageNumber: {
                  contains: search,
                  mode: "insensitive",
                },
              },
            },
            {
              voyage: {
                origin: {
                  contains: search,
                  mode: "insensitive",
                },
              },
            },
            {
              voyage: {
                destination: {
                  contains: search,
                  mode: "insensitive",
                },
              },
            },
            {
              voyage: {
                vessel: {
                  name: {
                    contains: search,
                    mode: "insensitive",
                  },
                },
              },
            },
          ],
        }
      : undefined,
    select: {
      id: true,
      totalSlots: true,
      availableSlots: true,
      pricePerSlot: true,
      voyage: {
        select: {
          voyageNumber: true,
          origin: true,
          destination: true,
          estimatedTimeOfArrival: true,
          vessel: {
            select: {
              name: true,
            },
          },
        },
      },
    },
  });

  return offers;
};

const createOffer = async ({ totalSlots, pricePerSlot, voyageId }, userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { company: true },
  });

  if (!user) {
    throw new AppError("User not found", 404);
  }

  if (!user.company.types.includes("FEEDER")) {
    throw new AppError("Access denied", 403);
  }

  const existingVoyage = await prisma.voyage.findUnique({
    where: { id: voyageId },
    include: { vessel: true },
  });

  if (!existingVoyage) {
    throw new AppError("Voyage not found", 404);
  }

  if (user.companyId !== existingVoyage.vessel.companyId) {
    throw new AppError("Access denied", 403);
  }

  return prisma.slotOffer.create({
    data: {
      totalSlots,
      availableSlots: totalSlots,
      pricePerSlot,
      voyage: {
        connect: { id: voyageId },
      },
    },
  });
};

module.exports = {
  getAllOffers,
  createOffer,
};
