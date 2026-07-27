// create response utility function to send response in express routes
export const sendResponse = (res, statusCode, success, message, data) => {
    res.status(statusCode).json({ success, message, data });
}