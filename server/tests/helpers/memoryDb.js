const os = require('node:os');
const mongoose = require('mongoose');
const { MongoMemoryReplSet } = require('mongodb-memory-server');
const models = require('../../src/models');

// A throwaway single-node replica set, like the one in docker-compose.yml.
let replSet;

async function startDb() {
  replSet = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  await mongoose.connect(replSet.getUri('seatlock-test'), {
    // The MongoDB driver loads `os` with a dynamic import(), which Jest's
    // sandbox does not support, so the connection handshake goes out empty.
    // Passing `os` directly avoids that. Only needed under Jest.
    runtimeAdapters: { os },
  });
  await Promise.all(Object.values(models).map((Model) => Model.syncIndexes()));
}

async function clearDb() {
  await Promise.all(Object.values(models).map((Model) => Model.deleteMany({})));
}

async function stopDb() {
  await mongoose.disconnect();
  if (replSet) await replSet.stop();
}

// The first run downloads a MongoDB binary, which can take a while.
const START_TIMEOUT_MS = 120_000;

module.exports = { startDb, clearDb, stopDb, START_TIMEOUT_MS };
