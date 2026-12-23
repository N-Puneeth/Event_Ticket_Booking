const request = require('supertest');
const { createApp } = require('../src/app');

const app = createApp({ clientOrigin: 'http://localhost:5173', isDbConnected: () => true });

describe('error handling', () => {
  it('returns 404 JSON for unknown routes', async () => {
    const res = await request(app).get('/api/nope');

    expect(res.status).toBe(404);
    expect(res.body.error).toMatch(/Route not found/);
  });

  it('returns 400 for malformed JSON bodies', async () => {
    const res = await request(app)
      .post('/api/health')
      .set('Content-Type', 'application/json')
      .send('{"broken":');

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Request body is not valid JSON');
  });

  it('returns 413 for oversized bodies', async () => {
    const res = await request(app)
      .post('/api/health')
      .send({ data: 'x'.repeat(20 * 1024) });

    expect(res.status).toBe(413);
  });
});
