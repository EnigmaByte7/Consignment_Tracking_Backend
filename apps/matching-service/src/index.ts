import { createConsumer } from "../../../packages/kafka/consumer";
import { getProducer } from "../../../packages/kafka/producer";
import { redisClient } from "../../../packages/redis/redisClient";
import { pgClient } from "../../../packages/db/pgClient";
import { trackRegistry } from "../../shared/track-registry/track.registry";

const consumer = createConsumer("matching-group");

const run = async () => {
  await consumer.connect();
  await consumer.subscribe({ topic: "order.created" });

  await consumer.run({
    eachMessage: async ({ message }) => {
      const event = JSON.parse(message.value!.toString());
      console.log(event);
      handleOrder(event)
    }
  });
};


const handleOrder = async (order: any) => {
  const producer = await getProducer()
  if(!producer) return 
  const { orderId, pickupLat, pickupLng, dropLat, dropLng } = order;

  console.log("Matching order:", orderId);

  const riders = await redisClient.georadius("geo:riders", pickupLng, pickupLat, 5, "km");

  for (const riderId of riders) {
    const status = await redisClient.get(`rider:status:${riderId}`);
    if (status !== "available") continue;

    const lock = await redisClient.set(`rider:lock:${riderId}`,"1","EX", 5,"NX");

    if (!lock) continue;

    await redisClient.set(`rider:status:${riderId}`, "busy");

    await pgClient.query(
      `UPDATE orders SET status=$1, rider_id=$2 WHERE id=$3`,
      ["ASSIGNED", riderId, orderId]
    );

    await producer.send({
      topic: "order.assigned",
      messages: [
        {
          key: orderId,
          value: JSON.stringify({
            orderId,
            riderId,
            pickupLat,
            pickupLng,
            dropLat, 
            dropLng
          })
        }
      ]
    });

    console.log(`Assigned rider ${riderId} to order ${orderId}`);
    //later on will add option to confirm order from rider

    await redisClient.set(`rider:status:${riderId}`, "BUSY");

    return;
  }

  console.log("No rider found for order", orderId);
};


run()