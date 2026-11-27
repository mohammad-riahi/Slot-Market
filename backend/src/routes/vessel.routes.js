const express = require("express");

const router = express.Router();

const vesselController = require("../controllers/vessel.controller");
const authMiddleware = require("../middlewares/auth.middleware");

router.use(authMiddleware.authenticateToken);

router.get("/", vesselController.getAllVessels);

module.exports = router;
