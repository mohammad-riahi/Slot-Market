const express = require("express");

const router = express.Router();

const offerController = require("../controllers/offer.controller");

const authMiddleware = require("../middlewares/auth.middleware");
const roleMidllewares = require("../middlewares/role.middlewares");

router.use(authMiddleware.authenticateToken);

router.post(
  "/",
  roleMidllewares.authorizeRoles("FEEDER"),
  offerController.createOffer,
);
router.get("/", offerController.getAllOffers);

module.exports = router;
