import logger from "../../../../shared/logger.js";
import { sendResponse } from "../../../../shared/Response.js";
import { tryCatchWrapper } from "../../../../shared/TryCatch.js";
import { registerService } from "../service/auth.service.js";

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