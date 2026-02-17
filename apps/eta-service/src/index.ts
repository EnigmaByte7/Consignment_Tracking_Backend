import { createConsumer } from "../../../packages/kafka/consumer";
import { trackRegistry } from "../../shared/track-registry/track.registry";
import { getProducer } from "../../../packages/kafka/producer";

const run = async () => {
    const consumer = createConsumer("service-eta-group");
  await consumer.connect();
  const producer = await getProducer()
  await consumer.subscribe({ topic: "rider.location.update" });
    await consumer.subscribe({ topic: "order.assigned" });

  await consumer.run({
    eachMessage: async ({topic, message }) => {
        const event = JSON.parse(message.value!.toString());
        const {  orderId, riderId, lat, lng,} = event

        if (topic === "order.assigned") {
            const { riderId, dropLat, dropLng } = event;

            trackRegistry.createForRider(riderId, dropLat, dropLng);
            console.log("Tracking initialized for rider:", riderId);
            return;
        }

        if(topic === "rider.location.update"){
            const state = trackRegistry.get(riderId);
            console.log('riders state ->', state);
            
            state?.addPoint(lat, lng, Date.now());
            const eta = state?.getETA();
            console.log('ETAAAA ->', eta);
            
            await producer?.send({
                topic: "eta.updates",
                messages: [
                    {
                        key: orderId,
                        value: JSON.stringify({
                            lat, lng, riderId, orderId, eta
                        })
                    }
                ]
            })
        }
      
    }
  });
};

run()

