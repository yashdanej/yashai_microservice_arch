import logger from "../../../../shared/logger.js";
import bcrypt from "bcrypt";
import User from "../models/user.model.js";
import { sendMessage } from "../config/producers.js";
import env from "../config/env.js";
import redis from "../../../../shared/redis.js";
import { tryCatchWrapper } from "../../../../shared/TryCatch.js";
import { generateToken, verifyToken } from "../../../../shared/utils.js";
import crypto from "crypto";
import jwt from "jsonwebtoken";

export const registerService = async (userData) => {
  try {
    const { username, email, password } = userData;
    const hash = await bcrypt.hash(password, 12);
    const otp = Math.floor(100000 + Math.random() * 900000).toString(); // Generate a 6-digit OTP
    const user = {
      username,
      email,
      password: hash,
    };
    await redis.setex(`otp:${email}`, 300, otp); // Store OTP in Redis with a 5-minute expiration

    // add into db
    const newUser = new User(user);
    await newUser.save();
    delete user.password; // Remove password before sending to Kafka
    user.otp = otp; // Add OTP to the user object before sending to Kafka
    logger.info(`user`, user);
    await sendMessage({
      topic: env.KAFKA_TOPIC,
      key: email,
      value: user,
    });
    logger.info(`User registered: ${email}`);
    return newUser;
  } catch (error) {
    logger.error("Error registering user:", error);
    throw error;
  }
};

export const verifyUserService = async (email, otp) => {
  const storedOtp = await redis.get(`otp:${email}`);
  logger.info(`Stored OTP for ${email}: ${storedOtp}, Provided OTP: ${otp}`);
  if (!storedOtp) {
    throw new Error("OTP expired or not found");
  }
  if (storedOtp !== otp) {
    throw new Error("Invalid OTP");
  }
  await User.updateOne({ email }, { $set: { isEmailVerified: true } });
  await redis.del(`otp:${email}`); // Delete OTP after successful verification
  return storedOtp;
};

export const loginService = async (
  email,
  password,
  { deviceId, userAgent, ip }
) => {
  const user = await User.findOne({ email }).select("+password");
  logger.info(`User, ${user}`);
  if (!user) {
    throw new Error("User not found");
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw new Error("Invalid password");
  }

  const jti = crypto.randomUUID();

  const accessToken = generateToken(
    {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      isEmailVerified: user.isEmailVerified,
    },
    env.JWT_SECRET,
    env.JWT_EXPIRES_IN
  );

  const refreshToken = generateToken(
    {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      isEmailVerified: user.isEmailVerified,
      jti,
    },
    env.REFRESH_TOKEN_SECRET,
    env.REFRESH_TOKEN_EXPIRES_IN
  );

  const tokenHash = crypto
    .createHash("sha256")
    .update(refreshToken)
    .digest("hex");

  const session = {
    userId: user._id.toString(),
    jti,
    deviceId,
    userAgent,
    ip,
    createdAt: new Date().toISOString(),
  };

  // Store session
  await redis.set(
    `refresh:${tokenHash}`,
    JSON.stringify(session),
    "EX",
    7 * 24 * 60 * 60
  );

  // Maintain index for "logout all"
  await redis.sadd(`user_sessions:${user._id}`, tokenHash);

  await redis.expire(
    `user_sessions:${user._id}`,
    7 * 24 * 60 * 60
  );

  return {
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
      isEmailVerified: user.isEmailVerified,
      role: user.role,
      isActive: user.isActive,
    },
    accessToken,
    refreshToken,
  };
};

export const refreshTokenService = async (refreshToken) => {
  // Verify JWT
  const payload = await verifyToken(
    refreshToken,
    env.REFRESH_TOKEN_SECRET
  );

  // Hash the received token
  const tokenHash = crypto
    .createHash("sha256")
    .update(refreshToken)
    .digest("hex");

  // Check if session exists
  const session = await redis.get(`refresh:${tokenHash}`);

  if (!session) {
    throw new Error("Invalid or expired refresh token");
  }

  // Generate new access token
  const accessToken = generateToken(
    {
      id: payload.id,
      email: payload.email,
      role: payload.role,
      isActive: payload.isActive,
      isEmailVerified: payload.isEmailVerified,
    },
    env.JWT_SECRET,
    env.JWT_EXPIRES_IN
  );

  return {
    accessToken,
  };
};

export const logoutService = async (refreshToken) => {

  const payload = await verifyToken(
    refreshToken,
    env.REFRESH_TOKEN_SECRET
  );

  const tokenHash = crypto
    .createHash("sha256")
    .update(refreshToken)
    .digest("hex");

  await redis.del(`refresh:${tokenHash}`);

  await redis.srem(
    `user_sessions:${payload.id}`,
    tokenHash
  );

  return true;
};

export const logoutAllService = async (userId) => {

  const sessionKeys = await redis.smembers(
    `user_sessions:${userId}`
  );

  if (sessionKeys.length > 0) {

    const pipeline = redis.multi();

    sessionKeys.forEach((hash) => {
      pipeline.del(`refresh:${hash}`);
    });

    pipeline.del(`user_sessions:${userId}`);

    await pipeline.exec();
  }

  return true;
};