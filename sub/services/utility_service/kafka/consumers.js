import { kafka } from "../../../shared/kafka.js";
import logger from "../../../shared/logger.js";
import { getVerificationEmailTemplate } from "../email_templates/verification.js";
import { sendEmail } from "../mailer.js";

export const consumer = kafka.consumer({
    groupId: process.env.KAFKA_GROUP_ID,
    sessionTimeout: 30000,
    heartbeatInterval: 3000
});

export const producer = kafka.producer({
    allowAutoTopicCreation: false,
});


export const sendMailConsumer = async () => {
  try {
    await consumer.connect();

    await consumer.subscribe({
      topic: process.env.KAFKA_TOPIC,
      fromBeginning: false,
    });

    logger.info(`Subscribed to ${process.env.KAFKA_TOPIC}`);

    await consumer.run({
      autoCommit: false,

      eachMessage: async ({ topic, partition, message, heartbeat }) => {
        const commitOffset = async () => {
          await consumer.commitOffsets([
            {
              topic,
              partition,
              offset: (Number(message.offset) + 1).toString(),
            },
          ]);
        };

        try {
          const payload = JSON.parse(message.value.toString());
            logger.info(`Received message: ${JSON.stringify(payload)}`);
          const { email, username, otp, retryCount = 0 } = payload;

          const template = getVerificationEmailTemplate(username, otp);

          await sendEmail(email, template.subject, template.html);

          await commitOffset();

          logger.info(`Email sent successfully to ${email}`);
        } catch (err) {
          logger.error(
            `Mail consumer failed. Offset=${message.offset}. Error=${err.message}`,
          );

          const payload = JSON.parse(message.value.toString());

          const retryCount = payload.retryCount || 0;

          if (retryCount < 3) {
            payload.retryCount = retryCount + 1;

            logger.warn(
              `Retrying email (${payload.retryCount}/3) for ${payload.email}`,
            );

            await producer.send({
              topic: process.env.KAFKA_RETRY_TOPIC,
              messages: [
                {
                  key: message.key?.toString(),
                  value: JSON.stringify(payload),
                },
              ],
            });
          } else {
            logger.error(`Moving message to DLQ for ${payload.email}`);

            await producer.send({
              topic: process.env.KAFKA_DLQ_TOPIC,
              messages: [
                {
                  key: message.key?.toString(),
                  value: message.value,
                  headers: {
                    reason: err.message,
                    failedAt: new Date().toISOString(),
                  },
                },
              ],
            });
          }

          // Commit whether the message went to the retry topic or the DLQ.
          // This prevents the original message from being reprocessed forever.
          await commitOffset();
        } finally {
          await heartbeat();
        }
      },
    });
  } catch (err) {
    logger.error("Failed to start mail consumer", err);
    process.exit(1);
  }
};

const disconnectConsumer = async () => {
    await consumer.disconnect();

    logger.info("Kafka Consumer Disconnected");
};