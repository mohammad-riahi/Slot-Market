const prisma = require("../config/prisma");

const getAllBookings = async (userId) => {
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
  if (user.company.type === "LINE_AGENT") {
    const booking = await prisma.booking.findMany({
      where: {
        userId: userId,
      },
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
        offer: {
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
        },
      },
    });
    return booking;
  }

  if (user.company.type === "FEEDER") {
    const booking = await prisma.booking.findMany({
      where: {
        offer: {
          voyage: {
            vessel: {
              companyId: user.companyId,
            },
          },
        },
      },
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
        offer: {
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
        },
      },
    });

    if (user.company.type !== "FEEDER" && user.company.type !== "LINE_AGENT") {
      throw new Error("ACCESS_DENIED");
    }

    return booking;
  }
};

const getBookingById = async (bookingId, userId) => {
  const booking = await prisma.booking.findUnique({
    where: {
      id: bookingId,
    },
    include: {
      user: true,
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
    throw new Error("BOOKING_NOT_FOUND");
  }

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

  if (user.company.type === "LINE_AGENT") {
    if (booking.userId !== userId) {
      throw new Error("ACCESS_DENIED");
    }
  }

  if (user.company.type === "FEEDER") {
    if (user.companyId !== booking.offer.voyage.vessel.companyId) {
      throw new Error("ACCESS_DENIED");
    }
  }

  if (user.company.type !== "LINE_AGENT" && user.company.type !== "FEEDER") {
    throw new Error("ACCESS_DENIED");
  }
  return booking;
};

const createBooking = async ({ quantity, offerId, userId }) => {
  // CHECK IF USER EXIST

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

  if (user.company.type !== "LINE_AGENT") {
    throw new Error("ACCESS_DENIED");
  }

  // finding requested offer
  const offer = await prisma.slotOffer.findUnique({
    where: {
      id: offerId,
    },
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

  // checking if the offer exists
  if (!offer) {
    throw new Error("OFFER_NOT_EXIST");
  }

  // checking if the company type is feeder
  if (offer.voyage.vessel.company.type !== "FEEDER") {
    throw new Error("COMPANY_TYPE_ERROR");
  }
  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new Error("INVALID_QUANTITY");
  }
  if (quantity > offer.availableSlots) {
    // CHECKING AVAILABLE SLOTS
    throw new Error("INSUFFICIENT_CAPACITY");
  }

  //creating Booking

  const booking = await prisma.booking.create({
    data: {
      quantity,
      offerId,
      userId,
      status: "PENDING",
    },
  });
  return booking;
};

// confirming booking request and safe capacity management

const approveBooking = async (bookingId, userId) => {
  return await prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({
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

    const booking = await tx.booking.findUnique({
      where: {
        id: bookingId,
      },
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
      throw new Error("BOOKING_NOT_FOUND");
    }

    if (user.companyId !== booking.offer.voyage.vessel.companyId) {
      throw new Error("ACCESS_DENIED");
    }

    if (booking.status !== "PENDING") {
      throw new Error("BOOKING_NOT_PENDING");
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
      throw new Error("BOOKING_NOT_PENDING");
    }

    // lowering capacity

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
      throw new Error("INSUFFICIENT_CAPACITY");
    }

    return tx.booking.findUnique({
      where: {
        id: bookingId,
      },
    });
  });
};

const rejectBooking = async (bookingId, userId) => {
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

  const booking = await prisma.booking.findUnique({
    where: {
      id: bookingId,
    },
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
    throw new Error("BOOKING_NOT_FOUND");
  }

  if (user.companyId !== booking.offer.voyage.vessel.companyId) {
    throw new Error("ACCESS_DENIED");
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
  // when we run and click on reject button it rejects the booking but if someone else clickes to reject same booking immediately if resuslt is 0 it recheckes the booking to make sure it is not already rejected 5
  if (result.count === 0) {
    const booking = await prisma.booking.findUnique({
      where: {
        id: bookingId,
      },
    });

    if (!booking) {
      throw new Error("BOOKING_NOT_FOUND");
    }

    throw new Error("BOOKING_NOT_PENDING");
  }

  const updatedBooking = await prisma.booking.findUnique({
    where: {
      id: bookingId,
    },
  });
  return updatedBooking;
};

module.exports = {
  createBooking,
  approveBooking,
  rejectBooking,
  getAllBookings,
  getBookingById,
};
