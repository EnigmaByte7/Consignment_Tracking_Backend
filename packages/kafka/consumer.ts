import { Kafka } from "kafkajs";
import dotenv from "dotenv";

dotenv.config();

const kafka = new Kafka({
  brokers: [process.env.KAFKA_BROKER || "localhost:9092"],
});

export const createConsumer = (groupId: string) => {
  return kafka.consumer({ groupId });
};
