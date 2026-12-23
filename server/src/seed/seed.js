const models = require('../models');
const { hashPassword } = require('../utils/password');
const { LAYOUTS, buildSections, buildSeats } = require('./layouts');
const { DEMO_USERS, EVENTS } = require('./data');

const { User, Event, Seat } = models;

// Wipes every SeatLock collection and inserts the demo data. Expects an open
// Mongoose connection. Safe to run repeatedly.
async function seed({ password }) {
  const allModels = Object.values(models);
  await Promise.all(allModels.map((Model) => Model.deleteMany({})));
  // Creates collections and makes sure every unique index exists before inserting.
  await Promise.all(allModels.map((Model) => Model.syncIndexes()));

  // All demo users share one password, hashed separately so each has its own salt.
  const users = await Promise.all(
    DEMO_USERS.map(async (user) => ({ ...user, passwordHash: await hashPassword(password) })),
  );
  await User.insertMany(users);

  let seatCount = 0;
  for (const { layout: layoutName, prices, ...details } of EVENTS) {
    const layout = LAYOUTS[layoutName];
    if (!layout) throw new Error(`Unknown layout "${layoutName}" for ${details.slug}`);

    const event = await Event.create({ ...details, sections: buildSections(layout, prices) });
    const seats = await Seat.insertMany(buildSeats(event._id, layout, prices));
    seatCount += seats.length;
  }

  return { users: users.length, events: EVENTS.length, seats: seatCount };
}

module.exports = { seed };
