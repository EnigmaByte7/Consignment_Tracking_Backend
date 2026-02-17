import express from "express";
import http from "http";
import { Server } from "socket.io";
import { socketRegistry } from "../../shared/registry/sockets.registry";
import { createConsumer } from "../../../packages/kafka/consumer";
import { getProducer } from "../../../packages/kafka/producer";

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*"
  }
});

io.on("connection", (socket) => {
  console.log("New socket connected:", socket.id);

  socket.on("register_rider", ({ riderId }) => {
    socketRegistry.registerRider(riderId, socket.id);
    console.log("Rider registered:", riderId);
  });
  
  socket.on("join_order_room", ({ orderId }) => {
    socket.join(`order_${orderId}`);
    console.log(`inside regisster -> order_${orderId}`);
  });

  socket.on("location_update", async (data) => {
    const { orderId, riderId, lat, lng } = data;
    const producer = await getProducer()
    if(!producer) return;

    await producer.send({
      topic: "rider.location.update",
      messages: [
        {
          key: orderId,
          value: JSON.stringify({
            orderId,
            riderId,
            lat,
            lng,
            timestamp: Date.now()
          })
        }
      ]
    });
  });


  socket.on("disconnect", () => {
    console.log("Socket disconnected:", socket.id);
  });
});


const consumer1 = createConsumer("sockets-gateway-group");

const run1 = async () => {
  await consumer1.connect();
  await consumer1.subscribe({ topic: "order.assigned" });

  await consumer1.run({
    eachMessage: async ({ message }) => {
      console.log('here.....');
      
      const event = JSON.parse(message.value!.toString());
      const { orderId,pickupLat, pickupLng, dropLat,  dropLng} = event
      const sid = socketRegistry.getRiderSocket(event.riderId)

      io.to(sid!).emit('START_TRIP', {
        orderId,
        pickupLat,
        pickupLng,
        dropLat, 
        dropLng
       })
    }
  });
};

run1()


const consumer2 = createConsumer("sockets-eta-group");

const run2 = async () => {
  await consumer2.connect();
  await consumer2.subscribe({ topic: "eta.updates" });

  await consumer2.run({
    eachMessage: async ({ message }) => {
      console.log('in eta.updates');
      
      const event = JSON.parse(message.value!.toString());
      const {  lat, lng, riderId, orderId, eta} = event
        console.log(`inside emit... order_${orderId}`);
      io.to(`order_${orderId}`).emit('ETA_UPDATE', {
        lat, lng, riderId, orderId, eta
       })
    }
  });
};

run2()

server.listen(4000, async () => {
  console.log("Gateway running on 4000");
});
