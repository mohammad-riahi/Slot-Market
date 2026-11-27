const { voyage } = require("../config/prisma");
const voyageService = require("../services/voyage.service");

//getting All voyages
const getAllVoyages = async (req, res) => {
  try {
    const userId = req.user.userId;
    const voyages = await voyageService.getAllVoyages(userId);

    return res.status(200).json({
      success: true,
      data: voyages,
    });
  } catch (error) {
    console.error("Error fetching voyages:", error);

    if (error.message === "USER_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "user not found",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// getting voyage using ID
const getVoyageById = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "invalid Voyage ID",
      });
    }

    const voyage = await voyageService.getVoyageById(id);

    if (!voyage) {
      return res.status(404).json({
        success: false,
        message: "Voyage not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: voyage,
    });
  } catch (error) {
    console.error("Error fetching voyage:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const searchVoyages = async (req, res) => {
  try {
    const { origin, destination } = req.query;

    const filters = {};

    if (origin) {
      filters.origin = origin.toUpperCase();
    }

    if (destination) {
      filters.destination = destination.toUpperCase();
    }
    const voyages = await voyageService.searchVoyages(filters);
    return res.status(200).json({
      success: true,
      data: voyages,
    });
  } catch (error) {
    console.error("Error searching voyages:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const createVoyage = async (req, res) => {
  try {
    // recieving data from request
    const {
      voyageNumber,
      origin,
      destination,
      departureDate,
      estimatedTimeOfArrival,
      vesselId,
    } = req.body;

    const userId = req.user.userId;
    // cheking neccessary fields
    if (
      !voyageNumber ||
      !origin ||
      !destination ||
      !departureDate ||
      !estimatedTimeOfArrival ||
      !vesselId
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
      });
    }

    // changing nd validating the data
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
      return res.status(400).json({
        success: false,
        message: "Invalid vessel ID or voyage dates",
      });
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
      userId,
    );

    return res.status(201).json({
      success: true,
      data: newVoyage,
    });
  } catch (error) {
    console.error("error creating voyage:", error);

    if (error.message === "USER_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "user not found",
      });
    }

    if (error.message === "ACCESS_DENIED") {
      return res.status(403).json({
        success: false,
        message: "access denied",
      });
    }
    if (error.message === "VESSEL_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "vessel not found",
      });
    }
    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "same voyage number already exists",
      });
    }
    return res.status(500).json({
      success: false,
      message: "internal server error",
    });
  }
};

module.exports = {
  getAllVoyages,
  getVoyageById,
  searchVoyages,
  createVoyage,
};
