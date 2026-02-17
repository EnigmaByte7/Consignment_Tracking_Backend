import { io }  from "socket.io-client";
import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';

const WS_URL = "http://localhost:4000"; 
const API_URL = "http://localhost:3000";  

const riderId = "cf049ac6-48c2-48dc-9637-d93e87a6cc13";
const userId = uuidv4();


async function startTest() {
    const res = await axios.post(`${API_URL}/rider/activate`, {
        riderId,
        lng: 79.9864,
        lat: 23.1815
        });

  console.log("Connecting rider socket...");
  const riderSocket = io(WS_URL);

  riderSocket.on("connect", () => {
    console.log("Rider connected");

    riderSocket.emit("register_rider", { riderId });
  });

  riderSocket.on("START_TRIP", (data) => {
    console.log("Rider received START_TRIP:", data);

    let lng = 79.9864
    let lat = 23.1815
    
    const route = [
    { lat: 23.1901, lng: 79.9857 },
    { lat: 23.19016, lng: 79.9858 },
    { lat: 23.19035, lng: 79.98618 },
    { lat: 23.1907, lng: 79.98682 },
    { lat: 23.19083, lng: 79.98707 },
    { lat: 23.19096, lng: 79.9873 },
    { lat: 23.19121, lng: 79.98779 },
    { lat: 23.19148, lng: 79.98832 },
    { lat: 23.19181, lng: 79.98897 },
    { lat: 23.1921, lng: 79.98955 },
    { lat: 23.19233, lng: 79.99003 },
    { lat: 23.19265, lng: 79.99071 },
    { lat: 23.19297, lng: 79.99141 },
    { lat: 23.19313, lng: 79.99171 },
    { lat: 23.19344, lng: 79.99227 },
    { lat: 23.19348, lng: 79.99233 },
    { lat: 23.19372, lng: 79.99274 },
    { lat: 23.19386, lng: 79.99297 },
    { lat: 23.19394, lng: 79.99312 },
    { lat: 23.19402, lng: 79.99335 },
    { lat: 23.19406, lng: 79.99344 },
    { lat: 23.19422, lng: 79.99385 },
    { lat: 23.19441, lng: 79.99435 },
    { lat: 23.19463, lng: 79.9949 },
    { lat: 23.19484, lng: 79.99548 },
    { lat: 23.19511, lng: 79.99623 },
    { lat: 23.19519, lng: 79.99646 },
    { lat: 23.19529, lng: 79.99676 },
    { lat: 23.19553, lng: 79.9974 },
    { lat: 23.19567, lng: 79.99778 },
    { lat: 23.19572, lng: 79.99794 },
    { lat: 23.19594, lng: 79.9985 },
    { lat: 23.1960428, lng: 79.9984653 },
];

    let i = 0;
    const interval = setInterval(() => {
      if (i >= route.length) {
        clearInterval(interval);
        console.log("Trip completed");
        return;
      }

      const point = route[i];

      riderSocket.emit("location_update", {
        riderId,
        orderId: data.orderId,
        lat: point.lat,
        lng: point.lng,
      });

      console.log("Sent location:", point.lat, point.lng);

      i++;

      console.log("Sent location:", lat, lng);
    }, 2000);
  });
}

startTest();
