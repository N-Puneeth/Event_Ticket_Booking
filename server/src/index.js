const http = require('node:http');
const { loadEnv } = require('./config/env');
const { connectDb, isDbConnected, disconnectDb } = require('./db');
const { createApp } = require('./app');

async function main() {
  const env = loadEnv();
  await connectDb(env.MONGODB_URI);

  const app = createApp({ clientOrigin: env.CLIENT_ORIGIN, isDbConnected });
  // A plain HTTP server so Socket.IO can share the same port later.
  const server = http.createServer(app);

  server.listen(env.PORT, () => {
    console.log(`SeatLock API listening on http://localhost:${env.PORT}`);
  });

  async function shutdown(signal) {
    console.log(`${signal} received, shutting down`);
    server.close();
    await disconnectDb();
    process.exit(0);
  }

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
