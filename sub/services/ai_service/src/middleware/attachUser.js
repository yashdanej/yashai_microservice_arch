export const attachUser = (req, res, next) => {
    req.user = {
        id: req.headers["x-user-id"],
        email: req.headers["x-user-email"],
        role: req.headers["x-user-role"],
        isActive: req.headers["x-user-is-active"] === "true",
        isEmailVerified:
            req.headers["x-user-is-email-verified"] === "true",
    };

    req.body.userId = req.user.id; // Attach userId to request body for downstream use

    next();
};