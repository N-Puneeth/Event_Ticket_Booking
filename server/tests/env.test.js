const { loadEnv } = require('../src/config/env');

const validEnv = { MONGODB_URI: 'mongodb://localhost:27017/seatlock?replicaSet=rs0' };

describe('loadEnv', () => {
  it('applies defaults for optional variables', () => {
    expect(loadEnv(validEnv)).toEqual({
      NODE_ENV: 'development',
      PORT: 4000,
      MONGODB_URI: validEnv.MONGODB_URI,
      CLIENT_ORIGIN: 'http://localhost:5173',
    });
  });

  it('turns PORT into a number', () => {
    expect(loadEnv({ ...validEnv, PORT: '5050' }).PORT).toBe(5050);
  });

  it('throws when MONGODB_URI is missing', () => {
    expect(() => loadEnv({})).toThrow(/MONGODB_URI/);
  });

  it('throws when MONGODB_URI is not a MongoDB URL', () => {
    expect(() => loadEnv({ MONGODB_URI: 'http://example.com' })).toThrow(/mongodb:\/\//);
  });

  it('throws when PORT is out of range', () => {
    expect(() => loadEnv({ ...validEnv, PORT: '70000' })).toThrow(/PORT/);
  });
});
