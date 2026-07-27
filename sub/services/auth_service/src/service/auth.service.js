import logger from "../../../../shared/logger.js";
import bcrypt from "bcrypt";
import User from "../models/user.model.js";
import { sendMessage } from "../config/producers.js";

export const registerService = async (userData) => {
  try {
    const { username, email, password } = userData;
    const hash = await bcrypt.hash(password, 12);
    const user = {
      username,
      email,
      password: hash,
    };

    await sendMessage({
      topic: process.env.KAFKA_TOPIC,
      key: email,
      value: user,
    });

    // add into db
    const newUser = new User(user);
    await newUser.save();

    logger.info(`User registered: ${email}`);
    return newUser;
  } catch (error) {
    logger.error("Error registering user:", error);
    throw error;
  }
};
