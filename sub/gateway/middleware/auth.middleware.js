import logger from "../../shared/logger.js";
import { sendResponse } from "../../shared/Response.js";
import { verifyToken } from "../../shared/utils.js";

export const authenticate = async (req, res, next) => {
    const auth = req.headers.authorization;

    if (!auth?.startsWith("Bearer ")) {
        return sendResponse(res, 401, false, "Unauthorized");
    }

    try {
        const token = auth.split(" ")[1];

        const payload = await verifyToken(
            token,
            process.env.JWT_SECRET
        );
        logger.info(`Token verified successfully for user: ${JSON.stringify(payload)}`);

        req.user = {
            id: payload.id,
            email: payload.email,
            role: payload.role,
            isActive: payload.isActive,
            isEmailVerified: payload.isEmailVerified,
        };

        next();
    } catch (error) {
        return sendResponse(res, 401, false, "Invalid token");
    }
};