import { createApp } from "./app";
import { env } from "./config/env";
import { prisma } from "./config/prisma";

const app = createApp();

const server = app.listen(env.PORT, () => {
  console.log(`Global Think Store API corriendo en http://localhost:${env.PORT}`);
  console.log(`Swagger UI disponible en http://localhost:${env.PORT}/api/docs`);
});

const shutdown = async (signal: string) => {
  console.log(`\nRecibido ${signal}. Cerrando servidor...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
};

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));
