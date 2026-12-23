// Usage (from the repo root): npm run seed
const mongoose = require('mongoose');
const { z } = require('zod');
const { loadEnv } = require('../config/env');
const { connectDb, disconnectDb } = require('../db');
const { seed } = require('./seed');
const { DEMO_USERS } = require('./data');

const seedEnvSchema = z.object({
  SEED_USER_PASSWORD: z.string().min(8, 'SEED_USER_PASSWORD must be at least 8 characters'),
});

async function main() {
  const env = loadEnv();
  if (env.NODE_ENV === 'production') {
    throw new Error('Refusing to seed: NODE_ENV is production and seeding deletes all data.');
  }

  const parsed = seedEnvSchema.safeParse(process.env);
  if (!parsed.success) throw new Error(parsed.error.issues[0].message);

  await connectDb(env.MONGODB_URI);
  console.log(`Seeding ${mongoose.connection.name}...`);

  const counts = await seed({ password: parsed.data.SEED_USER_PASSWORD });
  console.log(`Inserted ${counts.users} users, ${counts.events} events, ${counts.seats} seats.`);
  console.log(`Demo logins (password from SEED_USER_PASSWORD):`);
  for (const user of DEMO_USERS) console.log(`  ${user.email} (${user.role})`);

  await disconnectDb();
}

main().catch(async (err) => {
  console.error(err.message);
  await disconnectDb();
  process.exit(1);
});
