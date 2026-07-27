import nodemailer from "nodemailer";
import logger from "../../shared/logger.js";
import dotenv from "dotenv";
dotenv.config(); // Must be at the absolute top!

// Simple transporter using an App Password (No Client ID or Refresh Token needed)
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.MAIL_USER, // Your Gmail address
        pass: process.env.MAIL_APP_PASSWORD, // The 16-character App Password
    },
});

export const sendEmail = async (to, subject, html) => {
    try {
        const mailOptions = {
            from: `"AI Agent Platform" <${process.env.MAIL_USER}>`,
            to,
            subject,
            html,
        };

        const info = await transporter.sendMail(mailOptions);
        logger.info(`Email successfully sent to ${to}: ${info.messageId}`);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        logger.error(`Failed to send email to ${to}: ${error.message}`);
        throw error;
    }
};