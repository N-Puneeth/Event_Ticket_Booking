const mongoose = require('mongoose');
const { User, Event, Seat, Booking, WebhookEvent } = require('../src/models');
const { startDb, clearDb, stopDb, START_TIMEOUT_MS } = require('./helpers/memoryDb');

beforeAll(startDb, START_TIMEOUT_MS);
afterEach(clearDb);
afterAll(stopDb);

const DUPLICATE_KEY = 11000;
const id = () => new mongoose.Types.ObjectId();
const inTenMinutes = () => new Date(Date.now() + 10 * 60 * 1000);

function seatData(overrides = {}) {
  return { eventId: id(), label: 'A1', row: 'A', number: 1, section: 'gold', priceInPaise: 99900, ...overrides };
}

function bookingData(overrides = {}) {
  return {
    userId: id(),
    eventId: id(),
    seatIds: [id()],
    seatLabels: ['A1'],
    totalInPaise: 99900,
    expiresAt: inTenMinutes(),
    ...overrides,
  };
}

describe('Seat', () => {
  it('rejects a second seat with the same label in the same event', async () => {
    const eventId = id();
    await Seat.create(seatData({ eventId }));

    await expect(Seat.create(seatData({ eventId }))).rejects.toMatchObject({ code: DUPLICATE_KEY });
  });

  it('allows the same label in different events', async () => {
    await Seat.create(seatData());
    await expect(Seat.create(seatData())).resolves.toBeDefined();
  });

  it('rejects prices that are not whole paise', async () => {
    await expect(Seat.create(seatData({ priceInPaise: 999.5 }))).rejects.toThrow(/whole number of paise/);
  });

  it('requires holder and expiry when held, and a booking when booked', async () => {
    await expect(Seat.create(seatData({ status: 'held' }))).rejects.toThrow(/heldBy.*holdExpiresAt|holdExpiresAt.*heldBy/s);
    await expect(Seat.create(seatData({ status: 'booked' }))).rejects.toThrow(/bookingId/);
  });

  it('lets only one of many concurrent requests claim an available seat', async () => {
    const seat = await Seat.create(seatData());
    const users = Array.from({ length: 20 }, id);

    const results = await Promise.all(
      users.map((userId) =>
        Seat.updateOne(
          { _id: seat._id, status: 'available' },
          { status: 'held', heldBy: userId, holdExpiresAt: inTenMinutes() },
        ),
      ),
    );

    const winners = results.filter((r) => r.modifiedCount === 1);
    expect(winners).toHaveLength(1);
    const saved = await Seat.findById(seat._id);
    expect(saved.status).toBe('held');
    expect(users.map(String)).toContain(String(saved.heldBy));
  });
});

describe('Booking', () => {
  it('rejects two confirmed bookings that share a seat', async () => {
    const sharedSeat = id();
    await Booking.create(bookingData({ seatIds: [sharedSeat], status: 'confirmed' }));

    await expect(
      Booking.create(bookingData({ seatIds: [id(), sharedSeat], seatLabels: ['A2', 'A1'], status: 'confirmed' })),
    ).rejects.toMatchObject({ code: DUPLICATE_KEY });
  });

  it('allows a seat in many non-confirmed bookings (e.g. expired attempts)', async () => {
    const seat = id();
    await Booking.create(bookingData({ seatIds: [seat], status: 'expired' }));
    await Booking.create(bookingData({ seatIds: [seat], status: 'pending' }));

    await expect(Booking.create(bookingData({ seatIds: [seat], status: 'confirmed' }))).resolves.toBeDefined();
  });

  it('rejects more than 10 seats, repeated seats, and mismatched labels', async () => {
    const eleven = Array.from({ length: 11 }, id);
    await expect(
      Booking.create(bookingData({ seatIds: eleven, seatLabels: eleven.map((_, i) => `A${i + 1}`) })),
    ).rejects.toThrow(/1 to 10 different seats/);

    const seat = id();
    await expect(Booking.create(bookingData({ seatIds: [seat, seat], seatLabels: ['A1', 'A1'] }))).rejects.toThrow(
      /1 to 10 different seats/,
    );

    await expect(Booking.create(bookingData({ seatLabels: [] }))).rejects.toThrow(/one label per seat/);
  });

  it('rejects a fractional total', async () => {
    await expect(Booking.create(bookingData({ totalInPaise: 10.25 }))).rejects.toThrow(/whole number of paise/);
  });
});

describe('Event', () => {
  const eventData = (overrides = {}) => ({
    title: 'Test Night',
    slug: 'test-night',
    description: 'A test event.',
    category: 'concert',
    venue: { name: 'Test Hall', city: 'Pune' },
    startsAt: new Date('2027-01-01T18:00:00+05:30'),
    endsAt: new Date('2027-01-01T21:00:00+05:30'),
    sections: [{ key: 'gold', name: 'Gold', priceInPaise: 99900 }],
    ...overrides,
  });

  it('rejects a duplicate slug', async () => {
    await Event.create(eventData());
    await expect(Event.create(eventData())).rejects.toMatchObject({ code: DUPLICATE_KEY });
  });

  it('rejects an event that ends before it starts', async () => {
    await expect(Event.create(eventData({ endsAt: new Date('2027-01-01T17:00:00+05:30') }))).rejects.toThrow(
      /endsAt must be after startsAt/,
    );
  });

  it('rejects missing or duplicate section keys', async () => {
    await expect(Event.create(eventData({ sections: [] }))).rejects.toThrow(/at least one section/);
    const gold = { key: 'gold', name: 'Gold', priceInPaise: 1000 };
    await expect(Event.create(eventData({ sections: [gold, gold] }))).rejects.toThrow(/must be unique/);
  });
});

describe('User', () => {
  it('lowercases email, enforces uniqueness and hides the password hash', async () => {
    await User.create({ name: 'Test User', email: 'Test@SeatLock.test', passwordHash: 'x' });

    await expect(
      User.create({ name: 'Other User', email: 'test@seatlock.test', passwordHash: 'y' }),
    ).rejects.toMatchObject({ code: DUPLICATE_KEY });

    const found = await User.findOne({ email: 'test@seatlock.test' });
    expect(found.passwordHash).toBeUndefined();
    expect((await User.findOne().select('+passwordHash')).passwordHash).toBe('x');
  });

  it('rejects an invalid email', async () => {
    await expect(User.create({ name: 'Bad Email', email: 'not-an-email', passwordHash: 'x' })).rejects.toThrow(
      /email is not valid/,
    );
  });
});

describe('WebhookEvent', () => {
  it('stores each provider event only once', async () => {
    const webhook = { provider: 'razorpay', providerEventId: 'evt_123', type: 'payment.captured', payload: { a: 1 } };
    await WebhookEvent.create(webhook);

    await expect(WebhookEvent.create(webhook)).rejects.toMatchObject({ code: DUPLICATE_KEY });
  });
});
