const vesselService = require("../services/vessel.service");

const getAllVessels = async (req, res) => {
  try {
    const userId = req.user.userId;
    const vessels = await vesselService.getAllVessels(userId);

    return res.status(200).json({
      success: true,
      message: "vessels recieved successfully",
      data: vessels,
    });
  } catch (error) {
    console.error("Error fetching vessels:", error);

    if (error.message === "USER_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res
      .status(500)
      .json({ success: false, message: "can not fetch data" });
  }
};

module.exports = { getAllVessels };
