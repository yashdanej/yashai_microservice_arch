import logger from "../../../../shared/logger.js";
import { sendResponse } from "../../../../shared/Response.js";
import { tryCatchWrapper } from "../../../../shared/TryCatch.js";
import { loginService, logoutAllService, logoutService, refreshTokenService, registerService, verifyUserService } from "../service/auth.service.js";
import crypto from "crypto";

export const registerUser = tryCatchWrapper(async (req, res) => {
    const { username, email, password } = req.body;

    const user = await registerService({ username, email, password });
    logger.info(`User registered successfully: ${user}`);

    return sendResponse(
        res,
        201,
        true,
        "User registered successfully",
        user
    );
});

export const verifyUser = tryCatchWrapper(async (req, res) => {
    const { email, otp } = req.body;

    const verifiedOtp = await verifyUserService(email, otp);
    logger.info(`User verified successfully: ${email}`);

    return sendResponse(
        res,
        200,
        true,
        "User verified successfully",
        { email, otp: verifiedOtp }
    );
});

export const loginUser = tryCatchWrapper(async (req, res) => {
  const { email, password } = req.body;
  logger.info(`Attempting login for user: ${email}`);
  logger.info(`Request headers: ${JSON.stringify(req.headers)}`);
  logger.info(`password: ${password}`);
  const user = await loginService(email, password, {
    deviceId: req.headers["x-device-id"] || crypto.randomUUID(),
    userAgent: req.headers["user-agent"],
    ip:
      req.headers["x-forwarded-for"]?.split(",")[0] ||
      req.socket.remoteAddress,
  });

  logger.info(`User logged in successfully: ${email}`);

  return sendResponse(
    res,
    200,
    true,
    "User logged in successfully",
    user
  );
});

export const refreshToken = tryCatchWrapper(async (req, res) => {
  const { refreshToken } = req.body;

  const token = await refreshTokenService(refreshToken);

  return sendResponse(
    res,
    200,
    true,
    "Access token refreshed",
    token
  );
});

export const logout = tryCatchWrapper(async (req, res) => {

  await logoutService(req.body.refreshToken);

  return sendResponse(
    res,
    200,
    true,
    "Logged out successfully"
  );
});

export const logoutAll = tryCatchWrapper(async (req, res) => {
  logger.info(`Logging out user from all devices: ${req.headers["x-user-id"]}`);
  await logoutAllService(req.headers["x-user-id"]);

  return sendResponse(
    res,
    200,
    true,
    "Logged out from all devices"
  );
});