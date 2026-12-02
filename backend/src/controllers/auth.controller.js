const authService = require("../services/auth.service");
const AppError = require("../utils/AppError");

const loginUser = async (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    throw new AppError("Please enter email and password", 400);
  }

  const userDetails = await authService.loginUser({
    email,
    password,
  });

  return res.status(200).json({
    success: true,
    message: "Login successful",
    data: userDetails,
  });
};

const registerUser = async (req, res) => {
  const { name, email, password } = req.body || {};

  if (!name || !email || !password) {
    throw new AppError("Please fill all fields", 400);
  }

  const user = await authService.registerUser(
    { name, email, password },
    req.user.userId,
  );

  const { password: _, ...userWithoutPassword } = user;

  return res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: userWithoutPassword,
  });
};

module.exports = {
  registerUser,
  loginUser,
};
