import jwt from "jsonwebtoken";
import logger from "./logger.js";

export const generateToken = (user, secret, expiresIn) => {
  logger.info(`Generating token for user: ${JSON.stringify(user)}`);
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      isEmailVerified: user.isEmailVerified,
    },
    secret,
    {
      expiresIn: expiresIn,
    },
  );
};

export const verifyToken = async (token, secret) => {
  try {
    return await jwt.verify(token, secret);
  } catch (error) {
    throw new Error("Invalid or expired token");
  }
};
