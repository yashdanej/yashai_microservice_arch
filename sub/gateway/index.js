import express from "express";
import proxy from "express-http-proxy";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import { proxyHeaders } from "./utils/proxyHeaders.js";
import logger from "../shared/logger.js";
import { authenticate } from "./middleware/auth.middleware.js";

dotenv.config();
const app = express();
app.use(express.json());
app.use(cookieParser());

const PORT = process.env.PORT || 8000;

app.get("/api/health", (req, res) => {
  res.status(200).send("Gateway server is healthy");
});

app.use(
  "/api/auth/logout-all",
  authenticate,
  proxyHeaders(process.env.AUTH_SERVICE)
);

app.use("/api/auth",
  proxyHeaders(process.env.AUTH_SERVICE)
);
app.use("/api/user",
  authenticate,
  proxyHeaders(process.env.USER_SERVICE)
);
app.use("/api/email",
  proxyHeaders(process.env.UTILITY_SERVICE)
);

app.listen(PORT, () => {
  logger.info(`Gateway server is running on port ${PORT}`);
});