const bookingService = require("../services/booking.service");
const AppError = require("../utils/AppError");

const getAllBookings = async (req, res) => {
  const userId = req.user.userId;

  const bookings = await bookingService.getAllBookings(userId);

  return res.status(200).json({
    success: true,
    message: "All bookings received",
    data: bookings,
  });
};

const getBookingById = async (req, res) => {
  const id = Number(req.params.id);
  const userId = req.user.userId;

  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("Enter valid ID", 400);
  }

  const booking = await bookingService.getBookingById(id, userId);

  return res.status(200).json({
    success: true,
    message: "Booking retrieved successfully",
    data: booking,
  });
};

const createBooking = async (req, res) => {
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
    throw new AppError("Please enter valid data", 400);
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
};

const approveBooking = async (req, res) => {
  const bookingId = Number(req.params.id);
  const userId = req.user.userId;

  if (!Number.isInteger(bookingId) || bookingId <= 0) {
    throw new AppError("Invalid booking ID", 400);
  }

  const booking = await bookingService.approveBooking(bookingId, userId);

  return res.status(200).json({
    success: true,
    message: "Booking approved successfully",
    data: booking,
  });
};

const rejectBooking = async (req, res) => {
  const bookingId = Number(req.params.id);
  const userId = req.user.userId;

  if (!Number.isInteger(bookingId) || bookingId <= 0) {
    throw new AppError("Invalid booking ID", 400);
  }

  const booking = await bookingService.rejectBooking(bookingId, userId);

  return res.status(200).json({
    success: true,
    message: "Booking rejected successfully",
    data: booking,
  });
};

module.exports = {
  createBooking,
  approveBooking,
  rejectBooking,
  getAllBookings,
  getBookingById,
};
