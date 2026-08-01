import express from "express";
import env from "./config/env.js";
import logger from "../../../shared/logger.js";
import globalErrorHandler from "../../../shared/globalErrorHandler.js";
import router from "./routes/user.route.js";
import connectDB from "./config/db.js";
import { attachUser } from "./middleware/attachUser.js";

const app = express();
app.use(express.json());

const PORT = env.PORT || 8002;

app.use(attachUser); // Attach user middleware to extract user info from headers
app.use("/api/user", router);

app.get("/api/user/health", (req, res) => {
  res.status(200).send("User service is healthy");
});

app.use(globalErrorHandler);

app.listen(PORT, () => {
    connectDB().then(() => {
      // connect to the database successfully
      logger.info(`User service is running on port ${PORT}`);
    }).catch((err) => {
      // handle database connection error
      logger.error(`Failed to connect to the database: ${err.message}`);
    });
});