import { Router } from "express";
import { pgClient } from "../../../../packages/db/pgClient";
import { getProducer } from "../../../../packages/kafka/producer";
import { v4 as uuidv4 } from "uuid";

const router = Router();

router.post("/", async (req, res) => {
  try {
    const {userId, pickupLat, pickupLng, dropLat, dropLng } = req.body;
    console.log('received: ', userId, pickupLat, pickupLng, dropLat, dropLng);
    
    if (!userId || !pickupLat || !pickupLng || !dropLat || !dropLng) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const orderId = userId;

    await pgClient.query(
      `INSERT INTO orders 
      (id, user_id, pickup_lat, pickup_lng, drop_lat, drop_lng, status) 
      VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [ orderId, userId, pickupLat, pickupLng, dropLat, dropLng, "PENDING"]
    );

    const producer = await getProducer()
    if(!producer) return res.status(500).json({ message: "Something went Wrong!" });

    await producer.send({
      topic: "order.created",
      messages: [
        {
          key: orderId,
          value: JSON.stringify({orderId, userId, pickupLat, pickupLng, dropLat, dropLng
          })
        }
      ]
    });

    return res.json({ orderId });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Internal error" });
  }
});

export default router;
