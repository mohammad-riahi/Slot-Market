const voyageService = require("../services/voyage.service");
const AppError = require("../utils/AppError");

// Get all voyages with optional filters
const getVoyages = async (req, res) => {
  const { origin, destination } = req.query;

  const filters = {};

  if (origin) {
    filters.origin = origin.toUpperCase();
  }

  if (destination) {
    filters.destination = destination.toUpperCase();
  }

  const voyages = await voyageService.getVoyages(req.user.userId, filters);

  return res.status(200).json({
    success: true,
    data: voyages,
  });
};

// Get voyage by ID
const getVoyageById = async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("Invalid voyage ID", 400);
  }

  const voyage = await voyageService.getVoyageById(id, req.user.userId);

  return res.status(200).json({
    success: true,
    data: voyage,
  });
};

// Create voyage
const createVoyage = async (req, res) => {
  const {
    voyageNumber,
    origin,
    destination,
    departureDate,
    estimatedTimeOfArrival,
    vesselId,
  } = req.body;

  if (
    !voyageNumber ||
    !origin ||
    !destination ||
    !departureDate ||
    !estimatedTimeOfArrival ||
    !vesselId
  ) {
    throw new AppError("Please provide all required fields", 400);
  }

  const parsedVesselId = Number(vesselId);
  const departure = new Date(departureDate);
  const arrival = new Date(estimatedTimeOfArrival);

  if (
    !Number.isInteger(parsedVesselId) ||
    parsedVesselId <= 0 ||
    Number.isNaN(departure.getTime()) ||
    Number.isNaN(arrival.getTime()) ||
    arrival <= departure
  ) {
    throw new AppError("Invalid vessel ID or voyage dates", 400);
  }

  const newVoyage = await voyageService.createVoyage(
    {
      voyageNumber,
      origin,
      destination,
      departureDate: departure,
      estimatedTimeOfArrival: arrival,
      vesselId: parsedVesselId,
    },
    req.user.userId,
  );

  return res.status(201).json({
    success: true,
    data: newVoyage,
  });
};

module.exports = {
  getVoyages,
  getVoyageById,
  createVoyage,
};
