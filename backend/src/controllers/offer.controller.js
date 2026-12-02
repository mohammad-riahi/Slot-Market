const offerService = require("../services/offer.service");
const AppError = require("../utils/AppError");

const createOffer = async (req, res) => {
  const { voyageId, totalSlots, pricePerSlot } = req.body;
  const userId = req.user.userId;

  const slot = Number(totalSlots);
  const price = Number(pricePerSlot);
  const voyage = Number(voyageId);

  if (!Number.isInteger(slot) || slot <= 0) {
    throw new AppError("Invalid totalSlots", 400);
  }

  if (!Number.isInteger(price) || price <= 0) {
    throw new AppError("Invalid price", 400);
  }

  if (!Number.isInteger(voyage) || voyage <= 0) {
    throw new AppError("Invalid voyageId", 400);
  }

  const newOffer = await offerService.createOffer(
    {
      voyageId: voyage,
      totalSlots: slot,
      pricePerSlot: price,
    },
    userId,
  );

  return res.status(201).json({
    success: true,
    message: "Offer Created Successfully",
    data: newOffer,
  });
};

const getAllOffers = async (req, res) => {
  const search = req.query.search || "";

  const offers = await offerService.getAllOffers(search);

  return res.status(200).json({
    success: true,
    message: "Offers Have been received",
    data: offers,
  });
};

module.exports = {
  createOffer,
  getAllOffers,
};
