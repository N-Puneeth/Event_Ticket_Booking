const express = require('express');

// GET /api/health
// 200 when the API and database are both up, 503 when the database is down.
function createHealthRouter({ isDbConnected }) {
  const router = express.Router();

  router.get('/', (req, res) => {
    const dbUp = isDbConnected();

    res.status(dbUp ? 200 : 503).json({
      status: dbUp ? 'ok' : 'degraded',
      database: dbUp ? 'connected' : 'disconnected',
      uptimeSeconds: Math.round(process.uptime()),
    });
  });

  return router;
}

module.exports = { createHealthRouter };
