const vesselService = require("../services/vessel.service");

const getAllVessels = async (req, res) => {
  const userId = req.user.userId;

  const vessels = await vesselService.getAllVessels(userId);

  return res.status(200).json({
    success: true,
    message: "Vessels received successfully",
    data: vessels,
  });
};

module.exports = { getAllVessels };
