const { user } = require("../config/prisma");
const authService = require("../services/auth.service");

const registerUser = async (req, res) => {
  try {
    const { name, email, password, companyId } = req.body;

    if (!name || !email || !password || !companyId) {
      return res.status(400).json({
        success: false,
        message: "please fill all fields",
      });
    }

    const user = await authService.registerUser({
      name,
      password,
      email,
      companyId,
    });

    const { password: _, ...userWithoutPassword } = user;

    return res.status(201).json({
      success: true,
      message: "User registered succesfully",
      data: userWithoutPassword,
    });
  } catch (error) {
    console.error("Error registering user:", error);

    if (error.message === "INVALID_COMPANY_ID") {
      return res.status(400).json({
        success: false,
        message: "Invalid company ID",
      });
    }

    if (error.message === "COMPANY_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Company not found",
      });
    }

    if (error.message === "EMAIL_ALREADY_EXISTS" || error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "Email already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const userDetails = await authService.loginUser({ email, password });

    return res.status(200).json({
      success: true,
      message: "login succesfull",
      data: userDetails,
    });
  } catch (error) {
    console.error("Error logging in:", error);
    if (error.message === "INVALID_CREDENTIALS") {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error ",
    });
  }
};

module.exports = {
  registerUser,
  loginUser,
};
