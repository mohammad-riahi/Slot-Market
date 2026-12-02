const express = require("express");

const router = express.Router();

const bookingController = require("../controllers/booking.controller");

const authMiddleware = require("../middlewares/auth.middleware");
const roleMiddleware = require("../middlewares/role.middlewares");

router.use(authMiddleware.authenticateToken);

/**
 * @swagger
 * /api/bookings:
 *   get:
 *     summary: Get all bookings
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Bookings retrieved successfully
 *       400:
 *         description: Request failed. Try again.
 *       401:
 *         description: Unauthorized
 */
router.get("/", bookingController.getAllBookings);

/**
 * @swagger
 * /api/bookings/{id}:
 *   get:
 *     summary: Get booking by ID
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Booking ID
 *     responses:
 *       200:
 *         description: Booking retrieved successfully
 *       400:
 *         description: Invalid booking ID or request failed
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Access denied
 *       404:
 *         description: Booking not found
 */
router.get("/:id", bookingController.getBookingById);

/**
 * @swagger
 * /api/bookings:
 *   post:
 *     summary: Create a new booking
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     description: Only LINE_AGENT users can create bookings.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - quantity
 *               - offerId
 *             properties:
 *               quantity:
 *                 type: integer
 *                 example: 5
 *               offerId:
 *                 type: integer
 *                 example: 1
 *     responses:
 *       201:
 *         description: Booking created successfully
 *       400:
 *         description: Invalid booking data or request failed
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Only LINE_AGENT users are allowed
 *       404:
 *         description: Offer not found
 */
router.post(
  "/",
  roleMiddleware.authorizeRoles("LINE_AGENT"),
  bookingController.createBooking,
);

/**
 * @swagger
 * /api/bookings/{id}/approve:
 *   patch:
 *     summary: Approve a booking
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     description: Only FEEDER users can approve bookings.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Booking ID
 *     responses:
 *       200:
 *         description: Booking approved successfully
 *       400:
 *         description: Booking cannot be approved or request failed
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Only FEEDER users are allowed
 *       404:
 *         description: Booking not found
 */
router.patch(
  "/:id/approve",
  roleMiddleware.authorizeRoles("FEEDER"),
  bookingController.approveBooking,
);

/**
 * @swagger
 * /api/bookings/{id}/reject:
 *   patch:
 *     summary: Reject a booking
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     description: Only FEEDER users can reject bookings.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Booking ID
 *     responses:
 *       200:
 *         description: Booking rejected successfully
 *       400:
 *         description: Booking cannot be rejected or request failed
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Only FEEDER users are allowed
 *       404:
 *         description: Booking not found
 */
router.patch(
  "/:id/reject",
  roleMiddleware.authorizeRoles("FEEDER"),
  bookingController.rejectBooking,
);

module.exports = router;
