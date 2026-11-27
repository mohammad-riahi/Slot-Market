const prisma = require("../config/prisma");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const registerUser = async ({ name, email, password, companyId }) => {
  const id = Number(companyId);

  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("INVALID_COMPANY_ID");
  }

  const company = await prisma.company.findUnique({
    where: {
      id,
    },
  });

  if (!company) {
    throw new Error("COMPANY_NOT_FOUND");
  }

  const existingUser = await prisma.user.findUnique({
    where: {
      email,
    },
  });

  if (existingUser) {
    throw new Error("EMAIL_ALREADY_EXISTS");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      name,
      password: hashedPassword,
      email,
      companyId: id,
    },
  });
  return user;
};

const loginUser = async ({ email, password }) => {
  // checking and recieving user by email and also showing company details which is related to the user
  const user = await prisma.user.findUnique({
    where: {
      email,
    },
    include: {
      company: true,
    },
  });

  if (!user) {
    throw new Error("INVALID_CREDENTIALS");
  }

  // checking if entered password is the same with the one which is saved in DB
  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw new Error("INVALID_CREDENTIALS");
  }

  // generating token for the user whose details are true

  const token = jwt.sign(
    {
      userId: user.id,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "1d",
    },
  );
  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      companyId: user.companyId,
      role: user.company.type,
    },
    token,
  };
};

module.exports = {
  registerUser,
  loginUser,
};
