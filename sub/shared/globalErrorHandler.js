import logger from "./logger.js";

// create global error handler middleware to catch errors in express routes
const globalErrorHandler = (err, req, res, next) => {
    logger.error("Global error handler:", err);
    res.status(500).json({ success: false, error: err.message || "Internal Server Error" });
}

export default globalErrorHandler;