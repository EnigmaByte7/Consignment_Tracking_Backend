import express from "express";
import dotenv from "dotenv";
import riderRoutes from "./routes/rider.routes";
import orderRoutes from "./routes/order.routes";

dotenv.config();
const app = express();
app.use(express.json());

app.get("/health", (_, res) => res.send("API OK"));

app.use('/rider', riderRoutes)
app.use('/orders', orderRoutes)

app.listen(process.env.PORT || 3000, () => {
  console.log("API Gateway running");
});