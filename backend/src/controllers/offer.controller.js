const offerService = require("../services/offer.service");

const createOffer = async (req, res) => {
  try {
    const { voyageId, totalSlots, pricePerSlot } = req.body;
    const userId = req.user.userId;

    const slot = Number(totalSlots);
    const price = Number(pricePerSlot);
    const voyage = Number(voyageId);

    if (!slot || !Number.isInteger(slot) || slot <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid totalSlots",
      });
    }

    if (!price || !Number.isInteger(price) || price <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid price",
      });
    }

    if (!voyage || !Number.isInteger(voyage) || voyage <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid voyageId",
      });
    }

    const newOffer = await offerService.createOffer(
      { voyageId: voyage, totalSlots: slot, pricePerSlot: price },
      userId,
    );

    return res.status(201).json({
      success: true,
      message: "Offer Created Successfully",
      data: newOffer,
    });
  } catch (error) {
    console.error("Error creating offer:", error);

    if (error.message === "USER_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (error.message === "VOYAGE_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Voyage not found",
      });
    }

    if (error.message === "ACCESS_DENIED") {
      return res.status(403).json({
        success: false,
        message: "Access denied. You cannot create an offer for this voyage.",
      });
    }

    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "An offer already exists for this voyage",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getAllOffers = async (req, res) => {
  try {
    const offers = await offerService.getAllOffers();
    return res.status(200).json({
      success: true,
      message: "Offers Have been recieved",
      data: offers,
    });
  } catch (error) {
    console.error("Error fetching offers:", error);
    return res.status(500).json({
      success: false,
      message: "error recieving data",
    });
  }
};

module.exports = {
  createOffer,
  getAllOffers,
};
