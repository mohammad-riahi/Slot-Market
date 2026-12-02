const prisma = require("../config/prisma");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const AppError = require("../utils/AppError");

const registerUser = async ({ name, email, password }, adminId) => {
  const admin = await prisma.user.findUnique({
    where: { id: adminId },
    include: { company: true },
  });

  if (!admin) {
    throw new AppError("Admin not found", 404);
  }

  if (admin.company.adminId !== admin.id) {
    throw new AppError("Access denied. Company admin only.", 403);
  }

  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    throw new AppError("Email already exists", 409);
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    return await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        companyId: admin.companyId,
      },
    });
  } catch (error) {
    if (error.code === "P2002") {
      throw new AppError("Email already exists", 409);
    }

    throw error;
  }
};

const loginUser = async ({ email, password }) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
  }

  const user = await prisma.user.findUnique({
    where: { email },
    include: { company: true },
  });

  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw new AppError("Invalid email or password", 401);
  }

  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
    expiresIn: "1d",
  });

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      companyId: user.companyId,
      roles: user.company.types,
      isCompanyAdmin: user.company.adminId === user.id,
    },
    token,
  };
};

module.exports = {
  registerUser,
  loginUser,
};
