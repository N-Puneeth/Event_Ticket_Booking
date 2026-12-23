const request = require('supertest');
const { createApp } = require('../src/app');

function appWithDb(connected) {
  return createApp({ clientOrigin: 'http://localhost:5173', isDbConnected: () => connected });
}

describe('GET /api/health', () => {
  it('returns 200 and ok when the database is connected', async () => {
    const res = await request(appWithDb(true)).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ status: 'ok', database: 'connected' });
    expect(typeof res.body.uptimeSeconds).toBe('number');
  });

  it('returns 503 and degraded when the database is down', async () => {
    const res = await request(appWithDb(false)).get('/api/health');

    expect(res.status).toBe(503);
    expect(res.body).toMatchObject({ status: 'degraded', database: 'disconnected' });
  });

  it('allows requests from the client origin', async () => {
    const res = await request(appWithDb(true))
      .get('/api/health')
      .set('Origin', 'http://localhost:5173');

    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:5173');
  });
});
