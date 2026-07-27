import express from "express";
import dotenv from "dotenv";
import logger from "../../shared/logger.js";
import { sendEmail } from "./mailer.js";
import { getVerificationEmailTemplate } from "./email_templates/verification.js";
import { sendMailConsumer } from "./kafka/consumers.js";

dotenv.config();
const app = express();
app.use(express.json());

// Health check endpoint
app.get("/health", (req, res) => {
    res.status(200).send("Utility service is healthy");
});

await sendMailConsumer(); // Start the Kafka consumer to listen for email sending requests

// Example route to test sending email directly via HTTP request (Optional)
app.post("/api/email/send-test-email", async (req, res) => {
    try {
        const { email, username } = req.body;
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        // Generate template layout
        const template = getVerificationEmailTemplate(username || "User", otp || "123456");
        
        // Send email via Google service
        await sendEmail(email, template.subject, template.html);
        
        res.status(200).json({ success: true, message: "Email sent successfully!" });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

const PORT = process.env.PORT || 8002;
app.listen(PORT, () => {
    logger.info(`Utility service is running on port ${PORT}`);
});