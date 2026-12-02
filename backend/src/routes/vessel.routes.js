const express = require("express");

const router = express.Router();

const vesselController = require("../controllers/vessel.controller");
const authMiddleware = require("../middlewares/auth.middleware");

router.use(authMiddleware.authenticateToken);

/**
 * @swagger
 * /api/vessels:
 *   get:
 *     summary: Get all vessels
 *     tags: [Vessels]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Vessels retrieved successfully
 *       400:
 *         description: Request failed. Try again.
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       404:
 *         description: User not found
 */
router.get("/", vesselController.getAllVessels);

module.exports = router;
