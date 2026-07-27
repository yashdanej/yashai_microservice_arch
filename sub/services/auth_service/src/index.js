import express from "express";
import dotenv from "dotenv";
dotenv.config();
import env from "./config/env.js";
import logger from "../../../shared/logger.js";
import globalErrorHandler from "../../../shared/globalErrorHandler.js";
import { createTopics } from "../../../shared/kafka.js";
import { connectProducer } from "./config/producers.js";
import router from "./routes/auth.route.js";
import connectDB from "./config/db.js";

const app = express();
app.use(express.json());

const PORT = env.PORT || 8001;

app.use("/api/auth", router);

app.get("/api/auth/health", (req, res) => {
  res.status(200).send("Auth service is healthy");
});

await createTopics();

await connectProducer();

app.use(globalErrorHandler);

app.listen(PORT, () => {
    connectDB().then(() => {
      // connect to the database successfully
      logger.info(`Auth service is running on port ${PORT}`);
    }).catch((err) => {
      // handle database connection error
      logger.error(`Failed to connect to the database: ${err.message}`);
    });
});