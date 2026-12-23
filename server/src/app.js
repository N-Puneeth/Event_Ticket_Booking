const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const { createHealthRouter } = require('./routes/health');
const { notFound, errorHandler } = require('./middleware/errors');

// Builds the Express app without starting a server or touching the database,
// so tests can pass in fakes.
function createApp({ clientOrigin, isDbConnected }) {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: clientOrigin }));
  app.use(express.json({ limit: '10kb' }));

  app.use('/api/health', createHealthRouter({ isDbConnected }));

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
