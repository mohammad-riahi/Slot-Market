const express = require("express");
const { authenticateToken } = require("../middlewares/auth.middleware");
const {
  authorizeCompanyAdmin,
} = require("../middlewares/companyAdmin.middleware");

const router = express.Router();

const authController = require("../controllers/auth.controller");

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Create a new user for the admin's company
 *     tags: [Authentication]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *                 example: Test User
 *               email:
 *                 type: string
 *                 example: test@example.com
 *               password:
 *                 type: string
 *                 example: password123
 *     responses:
 *       201:
 *         description: User registered successfully
 *       400:
 *         description: Invalid input or request failed
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Company admin access required
 *       409:
 *         description: Email already exists
 */
router.post(
  "/register",
  authenticateToken,
  authorizeCompanyAdmin,
  authController.registerUser,
);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Login user
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 example: feeder@test.com
 *               password:
 *                 type: string
 *                 example: password123
 *     responses:
 *       200:
 *         description: Login successful
 *       400:
 *         description: Request failed. Try again.
 *       401:
 *         description: Invalid email or password
 */
router.post("/login", authController.loginUser);

module.exports = router;
