import { Router } from "express";
import { redisClient } from "../../../../packages/redis/redisClient";
import { v4 as uuidv4 } from "uuid";
const router = Router();

router.post("/activate", async (req, res) => {
  try {
    const { riderId, lat, lng } : {riderId: any, lat: number, lng: number}= req.body;
    const uriderId = riderId;
    console.log(uriderId);
    

    if (!riderId || !lat || !lng) {
      return res.status(400).json({ message: "Missing fields" });
    }
    
    redisClient.geoadd(
        "geo:riders",
        lng, lat, uriderId
    )
    await redisClient.set(
      `rider:status:${uriderId}`, "available"
    );

    return res.json({ message: `rider activated ${uriderId}` });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Internal error" });
  }
});

export default router;
