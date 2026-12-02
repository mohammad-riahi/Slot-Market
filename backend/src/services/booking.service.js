const prisma = require("../config/prisma");
const AppError = require("../utils/AppError");

const getAllBookings = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { company: true },
  });

  if (!user) {
    throw new AppError("User not found", 404);
  }

  const userRoles = user.company.types;
  const conditions = [];

  if (userRoles.includes("LINE_AGENT")) {
    conditions.push({ companyId: user.companyId });
  }

  if (userRoles.includes("FEEDER")) {
    conditions.push({
      offer: {
        voyage: {
          vessel: {
            companyId: user.companyId,
          },
        },
      },
    });
  }

  if (conditions.length === 0) {
    throw new AppError("Access denied", 403);
  }

  return prisma.booking.findMany({
    where: {
      OR: conditions,
    },
    include: {
      user: {
        select: {
          name: true,
          email: true,
        },
      },
      company: {
        select: {
          id: true,
          name: true,
        },
      },
      offer: {
        include: {
          voyage: {
            include: {
              vessel: {
                select: {
                  name: true,
                  companyId: true,
                },
              },
            },
          },
        },
      },
    },
  });
};

const getBookingById = async (bookingId, userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { company: true },
  });

  if (!user) {
    throw new AppError("User not found", 404);
  }

  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: {
      user: true,
      company: true,
      offer: {
        include: {
          voyage: {
            include: {
              vessel: true,
            },
          },
        },
      },
    },
  });

  if (!booking) {
    throw new AppError("Booking not found", 404);
  }

  const userRoles = user.company.types;

  const isLineAgent =
    userRoles.includes("LINE_AGENT") && booking.companyId === user.companyId;

  const isFeeder =
    userRoles.includes("FEEDER") &&
    user.companyId === booking.offer.voyage.vessel.companyId;

  if (!isLineAgent && !isFeeder) {
    throw new AppError("Access denied", 403);
  }

  return booking;
};

const createBooking = async ({ quantity, offerId, userId }) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { company: true },
  });

  if (!user) {
    throw new AppError("User not found", 404);
  }

  if (!user.company.types.includes("LINE_AGENT")) {
    throw new AppError("Access denied", 403);
  }

  const offer = await prisma.slotOffer.findUnique({
    where: { id: offerId },
    include: {
      voyage: {
        include: {
          vessel: {
            include: {
              company: true,
            },
          },
        },
      },
    },
  });

  if (!offer) {
    throw new AppError("Offer not found", 404);
  }

  if (!offer.voyage.vessel.company.types.includes("FEEDER")) {
    throw new AppError("Invalid offer owner", 400);
  }

  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new AppError("Invalid booking quantity", 400);
  }

  if (quantity > offer.availableSlots) {
    throw new AppError("Not enough available slots", 400);
  }

  return prisma.booking.create({
    data: {
      quantity,
      offerId,
      userId,
      companyId: user.companyId,
      status: "PENDING",
    },
  });
};

const approveBooking = async (bookingId, userId) => {
  return prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({
      where: { id: userId },
      include: { company: true },
    });

    if (!user) {
      throw new AppError("User not found", 404);
    }

    if (!user.company.types.includes("FEEDER")) {
      throw new AppError("Access denied", 403);
    }

    const booking = await tx.booking.findUnique({
      where: { id: bookingId },
      include: {
        offer: {
          include: {
            voyage: {
              include: {
                vessel: true,
              },
            },
          },
        },
      },
    });

    if (!booking) {
      throw new AppError("Booking not found", 404);
    }

    if (user.companyId !== booking.offer.voyage.vessel.companyId) {
      throw new AppError("Access denied", 403);
    }

    if (booking.status !== "PENDING") {
      throw new AppError("Booking is not pending", 400);
    }

    const updateBooking = await tx.booking.updateMany({
      where: {
        id: bookingId,
        status: "PENDING",
      },
      data: {
        status: "APPROVED",
      },
    });

    if (updateBooking.count === 0) {
      throw new AppError("Booking is not pending", 400);
    }

    const updatedOffer = await tx.slotOffer.updateMany({
      where: {
        id: booking.offerId,
        availableSlots: {
          gte: booking.quantity,
        },
      },
      data: {
        availableSlots: {
          decrement: booking.quantity,
        },
      },
    });

    if (updatedOffer.count === 0) {
      throw new AppError("Not enough available slots", 400);
    }

    return tx.booking.findUnique({
      where: { id: bookingId },
    });
  });
};

const rejectBooking = async (bookingId, userId) => {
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

  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: {
      offer: {
        include: {
          voyage: {
            include: {
              vessel: true,
            },
          },
        },
      },
    },
  });

  if (!booking) {
    throw new AppError("Booking not found", 404);
  }

  if (user.companyId !== booking.offer.voyage.vessel.companyId) {
    throw new AppError("Access denied", 403);
  }

  if (booking.status !== "PENDING") {
    throw new AppError("Booking is not pending", 400);
  }

  const result = await prisma.booking.updateMany({
    where: {
      id: bookingId,
      status: "PENDING",
    },
    data: {
      status: "REJECTED",
    },
  });

  if (result.count === 0) {
    throw new AppError("Booking is not pending", 400);
  }

  return prisma.booking.findUnique({
    where: { id: bookingId },
  });
};

module.exports = {
  createBooking,
  approveBooking,
  rejectBooking,
  getAllBookings,
  getBookingById,
};
