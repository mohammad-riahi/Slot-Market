const express = require("express");

const router = express.Router();

const bookingController = require("../controllers/booking.controller");

const authMiddleware = require("../middlewares/auth.middleware");
const roleMiddleware = require("../middlewares/role.middlewares");

router.use(authMiddleware.authenticateToken);

router.get("/", bookingController.getAllBookings);
router.get("/:id", bookingController.getBookingById);
router.post(
  "/",
  roleMiddleware.authorizeRoles("LINE_AGENT"),
  bookingController.createBooking,
);
router.patch(
  "/:id/approve",
  roleMiddleware.authorizeRoles("FEEDER"),
  bookingController.approveBooking,
);
router.patch(
  "/:id/reject",
  roleMiddleware.authorizeRoles("FEEDER"),
  bookingController.rejectBooking,
);

module.exports = router;
