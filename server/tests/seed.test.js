const mongoose = require('mongoose');
const { User, Event, Seat, Booking } = require('../src/models');
const { seed } = require('../src/seed/seed');
const { verifyPassword } = require('../src/utils/password');
const { startDb, stopDb, START_TIMEOUT_MS } = require('./helpers/memoryDb');

beforeAll(startDb, START_TIMEOUT_MS);
afterAll(stopDb);

const id = () => new mongoose.Types.ObjectId();

describe('seed', () => {
  it('replaces existing data with users, 12 events and their seats, and can run twice', async () => {
    // Leftover data from earlier use must be wiped.
    await Booking.create({
      userId: id(),
      eventId: id(),
      seatIds: [id()],
      seatLabels: ['A1'],
      totalInPaise: 100,
      expiresAt: new Date(),
    });

    await seed({ password: 'demo-password' });
    const counts = await seed({ password: 'demo-password' });

    expect(counts.events).toBe(12);
    expect(await Event.countDocuments()).toBe(12);
    expect(await User.countDocuments()).toBe(counts.users);
    expect(await Seat.countDocuments()).toBe(counts.seats);
    expect(await Booking.countDocuments()).toBe(0);

    const admin = await User.findOne({ role: 'admin' }).select('+passwordHash');
    await expect(verifyPassword('demo-password', admin.passwordHash)).resolves.toBe(true);

    // Every event's seats match its sections, and all start available.
    for (const event of await Event.find()) {
      const sectionKeys = event.sections.map((s) => s.key).sort();
      expect((await Seat.distinct('section', { eventId: event._id })).sort()).toEqual(sectionKeys);
    }
    expect(await Seat.countDocuments({ status: { $ne: 'available' } })).toBe(0);
  }, 60_000);
});
