const mongoose = require('mongoose');

async function connectDb(uri) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });

  // Seat booking relies on multi-document transactions, which MongoDB only
  // supports on a replica set. Refuse to start against a standalone server.
  const hello = await mongoose.connection.db.admin().command({ hello: 1 });
  if (!hello.setName) {
    await mongoose.disconnect();
    throw new Error(
      'MongoDB is not running as a replica set. Start the bundled one with: docker compose up -d',
    );
  }
}

function isDbConnected() {
  return mongoose.connection.readyState === mongoose.ConnectionStates.connected;
}

async function disconnectDb() {
  await mongoose.disconnect();
}

module.exports = { connectDb, isDbConnected, disconnectDb };
