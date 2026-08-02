import jwt from "jsonwebtoken";
import logger from "./logger.js";
import crypto from "crypto";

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


export const encryption = (text, secret) => {
  const cipher = crypto.createCipher("aes-256-cbc", secret);
  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");
  return encrypted;
}

export const decryption = (encryptedText, secret) => {
  const decipher = crypto.createDecipher("aes-256-cbc", secret);
  let decrypted = decipher.update(encryptedText, "hex", "utf8");
  decrypted += decipher.final("utf8");
  return decrypted;
}