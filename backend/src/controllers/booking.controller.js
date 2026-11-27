const bookingService = require("../services/booking.service");

const getAllBookings = async (req, res) => {
  try {
    const userId = req.user.userId;

    const bookings = await bookingService.getAllBookings(userId);

    return res.status(200).json({
      success: true,
      message: "All bookings received",
      data: bookings,
    });
  } catch (error) {
    console.error("Error getting bookings:", error);

    if (error.message === "USER_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (error.message === "ACCESS_DENIED") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getBookingById = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const userId = req.user.userId;

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Enter valid ID",
      });
    }

    const booking = await bookingService.getBookingById(id, userId);

    return res.status(200).json({
      success: true,
      message: "Booking retrieved successfully",
      data: booking,
    });
  } catch (error) {
    if (error.message === "BOOKING_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    if (error.message === "USER_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (error.message === "ACCESS_DENIED") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const createBooking = async (req, res) => {
  try {
    const { quantity, offerId } = req.body;
    const userId = req.user.userId;

    const parsedQuantity = Number(quantity);
    const parsedOfferId = Number(offerId);

    if (
      !Number.isInteger(parsedQuantity) ||
      !Number.isInteger(parsedOfferId) ||
      parsedQuantity <= 0 ||
      parsedOfferId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter valid data",
      });
    }

    const booking = await bookingService.createBooking({
      quantity: parsedQuantity,
      offerId: parsedOfferId,
      userId,
    });

    return res.status(201).json({
      success: true,
      message: "Booking created successfully",
      data: booking,
    });
  } catch (error) {
    console.error("Error creating booking:", error);

    if (error.message === "ACCESS_DENIED") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    if (error.message === "COMPANY_TYPE_ERROR") {
      return res.status(409).json({
        success: false,
        message: "Invalid offer owner",
      });
    }

    if (error.message === "OFFER_NOT_EXIST") {
      return res.status(404).json({
        success: false,
        message: "Offer not found",
      });
    }

    if (error.message === "INSUFFICIENT_CAPACITY") {
      return res.status(409).json({
        success: false,
        message: "Not enough available slots",
      });
    }

    if (error.message === "USER_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (error.message === "INVALID_QUANTITY") {
      return res.status(400).json({
        success: false,
        message: "Invalid booking quantity",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const approveBooking = async (req, res) => {
  try {
    const bookingId = Number(req.params.id);
    const userId = req.user.userId;

    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    const booking = await bookingService.approveBooking(bookingId, userId);

    return res.status(200).json({
      success: true,
      message: "Booking approved successfully",
      data: booking,
    });
  } catch (error) {
    console.error("Error approving booking:", error);

    if (error.message === "BOOKING_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    if (error.message === "BOOKING_NOT_PENDING") {
      return res.status(409).json({
        success: false,
        message: "Booking is not pending",
      });
    }

    if (error.message === "INSUFFICIENT_CAPACITY") {
      return res.status(409).json({
        success: false,
        message: "Not enough available slots",
      });
    }

    if (error.message === "USER_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (error.message === "ACCESS_DENIED") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const rejectBooking = async (req, res) => {
  try {
    const bookingId = Number(req.params.id);
    const userId = req.user.userId;

    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    const booking = await bookingService.rejectBooking(bookingId, userId);

    return res.status(200).json({
      success: true,
      message: "Booking rejected successfully",
      data: booking,
    });
  } catch (error) {
    if (error.message === "BOOKING_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    if (error.message === "BOOKING_NOT_PENDING") {
      return res.status(409).json({
        success: false,
        message: "Booking is not pending",
      });
    }

    if (error.message === "USER_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (error.message === "ACCESS_DENIED") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

module.exports = {
  createBooking,
  approveBooking,
  rejectBooking,
  getAllBookings,
  getBookingById,
};
