import { producer } from "../../../../shared/kafka.js";
import logger from "../../../../shared/logger.js";

let connected = false;

export const connectProducer = async () => {
    if (connected) return;

    await producer.connect();

    connected = true;

    logger.info("Kafka Producer Connected");
};

export const disconnectProducer = async () => {
    if (!connected) return;

    await producer.disconnect();

    connected = false;

    logger.info("Kafka Producer Disconnected");
};

export const sendMessage = async ({
    topic,
    key,
    value,
    headers = {},
}) => {
 logger.info(`Sending message to ${topic}`);
    await producer.send({

        topic,

        acks: -1, // Wait for all ISR replicas

        compression: 1,

        messages: [
            {
                key,
                value: JSON.stringify(value),
                headers,
                timestamp: Date.now().toString(),
            },
        ],
    });

      logger.info("Kafka send success");

};