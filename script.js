const fs = require("fs");
const path = require("path");

const root = process.cwd();

const folders = [
  "apps/api-gateway/src/routes",
  "apps/api-gateway/src/controllers",
  "apps/api-gateway/src/services",

  "apps/matching-service/src/consumers",
  "apps/matching-service/src/services",

  "apps/eta-service/src/consumers",
  "apps/eta-service/src/services",

  "apps/websocket-gateway/src/consumers",

  "packages/kafka",
  "packages/redis",
  "packages/db",
  "packages/logger",
  "packages/types",

  "docker",
  "scripts"
];

const files = {
  "apps/api-gateway/src/server.ts": `
import express from "express";
import dotenv from "dotenv";

dotenv.config();
const app = express();
app.use(express.json());

app.get("/health", (_, res) => res.send("API OK"));

app.listen(process.env.PORT || 3000, () => {
  console.log("API Gateway running");
});
`,

  "apps/matching-service/src/index.ts": `
console.log("Matching Service started");
`,

  "apps/eta-service/src/index.ts": `
console.log("ETA Service started");
`,

  "apps/websocket-gateway/src/server.ts": `
import { WebSocketServer } from "ws";

const wss = new WebSocketServer({ port: 8080 });

wss.on("connection", (ws) => {
  console.log("Client connected");
  ws.send("Connected to WebSocket server");
});
`,

  "packages/kafka/producer.ts": `
export const producer = {};
`,

  "packages/kafka/consumer.ts": `
export const consumer = {};
`,

  "packages/redis/redisClient.ts": `
export const redisClient = {};
`,

  "packages/db/pgClient.ts": `
export const pgClient = {};
`,

  "packages/logger/logger.ts": `
export const logger = console;
`,

  "packages/types/events.ts": `
export interface OrderCreated {
  orderId: string;
  userId: string;
}
`,

  "docker/docker-compose.yml": `
version: "3"
services:
  redis:
    image: redis
    ports:
      - "6379:6379"

  postgres:
    image: postgres
    environment:
      POSTGRES_PASSWORD: postgres
    ports:
      - "5432:5432"
`,
  
  ".env": `
PORT=3000
`,
  
  "tsconfig.json": `
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "rootDir": ".",
    "outDir": "dist",
    "esModuleInterop": true,
    "strict": true
  }
}
`
};

// Create folders
folders.forEach(folder => {
  const dirPath = path.join(root, folder);
  fs.mkdirSync(dirPath, { recursive: true });
  console.log("Created:", folder);
});

// Create files
Object.entries(files).forEach(([filePath, content]) => {
  const fullPath = path.join(root, filePath);
  fs.writeFileSync(fullPath, content.trim());
  console.log("Created:", filePath);
});

console.log("\n✅ Project scaffolded successfully!");
