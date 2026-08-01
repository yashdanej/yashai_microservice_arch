// get .env file and export the variables in env.js file. Then import env.js file in index.js file of both gateway and auth_service.
import fs from "fs";
import dotenv from "dotenv";
import logger from "../../../../shared/logger.js";
dotenv.config();

const env = {};
const envFile = fs.readFileSync(".env", "utf-8");
envFile.split("\n").forEach((line) => {
  const [key, ...values] = line.split("=");
  if (!key || values.length === 0) return;
  env[key.trim()] = values.join("=").trim();
});

console.log("Environment variables loaded from .env file", env);

logger.info("Environment variables loaded from .env file", env);
export default env;