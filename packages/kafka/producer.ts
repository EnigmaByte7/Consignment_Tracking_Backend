import { Kafka, Producer } from "kafkajs";
import dotenv from "dotenv";

dotenv.config();

const kafka = new Kafka({
  brokers: [process.env.KAFKA_BROKER || "localhost:9092"],
});

export const producer = kafka.producer();
let connected = false;

const connectProducer = async () => {
  await producer.connect();
  console.log("Kafka Producer connected")
  connected = true;
  return producer
};

export const getProducer = async () : Promise<Producer | null> => {
    if(!connected){
        try {
            return await connectProducer()
        }
        catch(e) {
            console.log('eror connecting producer, ', e);
            return null;
        }
    }
    return producer
}
