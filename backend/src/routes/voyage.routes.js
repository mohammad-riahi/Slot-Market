const express = require("express");

const router = express.Router();

const voyageController = require("../controllers/voyage.controller");

const authMiddleware = require("../middlewares/auth.middleware");
const roleMiddlewares = require("../middlewares/role.middlewares");

router.use(authMiddleware.authenticateToken);

router.get("/", voyageController.getAllVoyages);
router.get("/search", voyageController.searchVoyages);
router.get("/:id", voyageController.getVoyageById);
router.post(
  "/",
  roleMiddlewares.authorizeRoles("FEEDER"),
  voyageController.createVoyage,
);

module.exports = router;
