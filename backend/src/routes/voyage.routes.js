const express = require("express");

const router = express.Router();

const voyageController = require("../controllers/voyage.controller");

const authMiddleware = require("../middlewares/auth.middleware");
const roleMiddleware = require("../middlewares/role.middlewares");

router.use(authMiddleware.authenticateToken);

/**
 * @swagger
 * /api/voyages:
 *   get:
 *     summary: Get all voyages with optional filters
 *     tags: [Voyages]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: origin
 *         schema:
 *           type: string
 *         description: Filter voyages by origin
 *       - in: query
 *         name: destination
 *         schema:
 *           type: string
 *         description: Filter voyages by destination
 *     responses:
 *       200:
 *         description: Voyages retrieved successfully
 *       400:
 *         description: Invalid request or request failed
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: User not found
 */
router.get("/", voyageController.getVoyages);

/**
 * @swagger
 * /api/voyages/{id}:
 *   get:
 *     summary: Get voyage by ID
 *     tags: [Voyages]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Voyage ID
 *     responses:
 *       200:
 *         description: Voyage retrieved successfully
 *       400:
 *         description: Invalid voyage ID or request failed
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Voyage not found
 */
router.get("/:id", voyageController.getVoyageById);

/**
 * @swagger
 * /api/voyages:
 *   post:
 *     summary: Create a new voyage
 *     tags: [Voyages]
 *     security:
 *       - bearerAuth: []
 *     description: Only FEEDER users can create voyages.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - voyageNumber
 *               - origin
 *               - destination
 *               - estimatedTimeOfArrival
 *               - departureDate
 *               - vesselId
 *             properties:
 *               voyageNumber:
 *                 type: string
 *                 example: VYG-001
 *               origin:
 *                 type: string
 *                 example: Shanghai
 *               destination:
 *                 type: string
 *                 example: Hamburg
 *               estimatedTimeOfArrival:
 *                 type: string
 *                 format: date-time
 *               departureDate:
 *                 type: string
 *                 format: date-time
 *               vesselId:
 *                 type: integer
 *                 example: 1
 *     responses:
 *       201:
 *         description: Voyage created successfully
 *       400:
 *         description: Invalid request data or request failed
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Access denied
 *       404:
 *         description: Vessel not found
 */
router.post(
  "/",
  roleMiddleware.authorizeRoles("FEEDER"),
  voyageController.createVoyage,
);

module.exports = router;
