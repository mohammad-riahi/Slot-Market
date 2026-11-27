const prisma = require("../config/prisma");

const getAllOffers = async () => {
  const offers = await prisma.slotOffer.findMany({
    include: {
      voyage: {
        include: {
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
  //  Find user and company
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

  //  Check user role
  if (user.company.type !== "FEEDER") {
    throw new Error("ACCESS_DENIED");
  }

  //  Find voyage and its owner company
  const existingVoyage = await prisma.voyage.findUnique({
    where: {
      id: voyageId,
    },
    include: {
      vessel: {
        include: {
          company: true,
        },
      },
    },
  });

  if (!existingVoyage) {
    throw new Error("VOYAGE_NOT_FOUND");
  }

  //  Check voyage ownership
  if (user.companyId !== existingVoyage.vessel.companyId) {
    throw new Error("ACCESS_DENIED");
  }

  //  Create offer
  const newOffer = await prisma.slotOffer.create({
    data: {
      totalSlots,
      availableSlots: totalSlots,
      pricePerSlot,
      voyage: {
        connect: {
          id: voyageId,
        },
      },
    },
  });

  return newOffer;
};

module.exports = {
  getAllOffers,
  createOffer,
};
