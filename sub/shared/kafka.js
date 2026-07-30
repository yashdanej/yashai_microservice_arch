import { Kafka, logLevel } from "kafkajs";
import logger from "./logger.js";

console.log({
    KAFKA_BROKERS: process.env.KAFKA_BROKERS.split(","),
    KAFKA_CLIENT_ID: process.env.KAFKA_CLIENT_ID,
    KAFKA_GROUP_ID: process.env.KAFKA_GROUP_ID,
});

const brokers = process.env.KAFKA_BROKERS ? process.env.KAFKA_BROKERS.split(",") : ["localhost:9092"];

export const createKafka = (clientId) => {
    return new Kafka({
        clientId,
        brokers,

        retry: {
            retries: 10,
            initialRetryTime: 300,
            factor: 2
        },

        logLevel: logLevel.ERROR
    });
};

export const kafka = createKafka(process.env.KAFKA_CLIENT_ID);


const admin = kafka.admin();

export const createTopics = async () => {
    try {
        await admin.connect();

        logger.info("Kafka Admin Connected");

        const existingTopics = await admin.listTopics();

        const topicsToCreate = [
            {
                topic: process.env.KAFKA_TOPIC,
                numPartitions: 3,
                replicationFactor: 1,
            },
            {
                topic: process.env.KAFKA_RETRY_TOPIC,
                numPartitions: 3,
                replicationFactor: 1,
            },
            {
                topic: process.env.KAFKA_DLQ_TOPIC,
                numPartitions: 3,
                replicationFactor: 1,
            },
        ].filter(
            ({ topic }) => !existingTopics.includes(topic)
        );

        if (topicsToCreate.length === 0) {
            logger.info("All Kafka topics already exist.");
            return;
        }

        await admin.createTopics({
            waitForLeaders: true,
            topics: topicsToCreate,
        });

        logger.info(
            `Created Kafka topics: ${topicsToCreate
                .map((t) => t.topic)
                .join(", ")}`
        );
    } catch (err) {
        logger.error("Failed to create Kafka topics", err);
        throw err;
    } finally {
        await admin.disconnect();
    }
};

// const shutdown = async () => {

//     try {

//         await disconnectProducer();

//         await disconnectConsumer();

//         process.exit(0);

//     } catch (err) {

//         process.exit(1);

//     }

// };

// process.on("SIGINT", shutdown);

// process.on("SIGTERM", shutdown);