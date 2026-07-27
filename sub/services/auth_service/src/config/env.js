// get .env file and export the variables in env.js file. Then import env.js file in index.js file of both gateway and auth_service.
import fs from "fs";
import dotenv from "dotenv";
dotenv.config();

const env = {};
const envFile = fs.readFileSync(".env", "utf-8");
envFile.split("\n").forEach((line) => {
  const [key, value] = line.split("=");
  if (key && value) {
    env[key] = value;
  }
});

export default env;