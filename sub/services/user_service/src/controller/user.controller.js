import logger from "../../../../shared/logger.js";
import { sendResponse } from "../../../../shared/Response.js";

export const Me = (req, res) => {
    logger.info(`req.headers`, req.headers);
    const user = req.user;
    logger.info(`User details fetched successfully for user: ${JSON.stringify(user)}`);
    return sendResponse(res, 200, true, "User details fetched successfully", user)
};