const mongoose = require('mongoose');
const { paise } = require('./validators');

const SEAT_STATUSES = ['available', 'held', 'booked'];

// One document per seat. Booking a seat is a single conditional update, e.g.
//   Seat.updateOne({ _id, status: 'available' }, { status: 'held', ... })
// and MongoDB applies updates to one document atomically, so only one of two
// concurrent requests can match `status: 'available'`.
const seatSchema = new mongoose.Schema(
  {
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
    label: { type: String, required: true, match: /^[A-Z]{1,2}[1-9][0-9]{0,2}$/ },
    row: { type: String, required: true, match: /^[A-Z]{1,2}$/ },
    number: { type: Number, required: true, min: 1, max: 999, validate: Number.isInteger },
    section: { type: String, required: true },
    priceInPaise: { type: Number, required: true, min: 0, validate: paise },
    status: { type: String, enum: SEAT_STATUSES, default: 'available' },

    // Set while a user is checking out. A held seat whose hold has expired
    // counts as available again.
    heldBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      required() {
        return this.status === 'held';
      },
    },
    holdExpiresAt: {
      type: Date,
      default: null,
      required() {
        return this.status === 'held';
      },
    },

    // Set once the seat is paid for.
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      default: null,
      required() {
        return this.status === 'booked';
      },
    },
  },
  { timestamps: true },
);

// A seat exists exactly once per event.
seatSchema.index({ eventId: 1, label: 1 }, { unique: true });
// Loading an event's seat map and counting free seats.
seatSchema.index({ eventId: 1, status: 1 });

module.exports = mongoose.model('Seat', seatSchema);
module.exports.SEAT_STATUSES = SEAT_STATUSES;
