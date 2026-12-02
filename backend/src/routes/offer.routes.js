const express = require("express");

const router = express.Router();

const offerController = require("../controllers/offer.controller");

const authMiddleware = require("../middlewares/auth.middleware");
const roleMiddleware = require("../middlewares/role.middlewares");

router.use(authMiddleware.authenticateToken);

/**
 * @swagger
 * /api/offers:
 *   post:
 *     summary: Create a new slot offer
 *     tags: [Offers]
 *     security:
 *       - bearerAuth: []
 *     description: Only FEEDER users can create offers.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - totalSlots
 *               - pricePerSlot
 *               - voyageId
 *             properties:
 *               totalSlots:
 *                 type: integer
 *                 example: 100
 *               pricePerSlot:
 *                 type: integer
 *                 example: 250
 *               voyageId:
 *                 type: integer
 *                 example: 1
 *     responses:
 *       201:
 *         description: Offer created successfully
 *       400:
 *         description: Invalid request data or request failed
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Only FEEDER users are allowed
 *       404:
 *         description: Voyage not found
 */
router.post(
  "/",
  roleMiddleware.authorizeRoles("FEEDER"),
  offerController.createOffer,
);

/**
 * @swagger
 * /api/offers:
 *   get:
 *     summary: Get all available offers
 *     tags: [Offers]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Offers retrieved successfully
 *       400:
 *         description: Request failed. Try again.
 *       401:
 *         description: Unauthorized
 */
router.get("/", offerController.getAllOffers);

module.exports = router;
