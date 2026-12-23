const mongoose = require('mongoose');
const { paise } = require('./validators');

const MAX_SEATS_PER_BOOKING = 10;
const BOOKING_STATUSES = ['pending', 'confirmed', 'cancelled', 'expired', 'failed'];

const bookingSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
    seatIds: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Seat' }],
      validate: {
        validator(ids) {
          const unique = new Set(ids.map(String));
          return ids.length >= 1 && ids.length <= MAX_SEATS_PER_BOOKING && unique.size === ids.length;
        },
        message: `a booking needs 1 to ${MAX_SEATS_PER_BOOKING} different seats`,
      },
    },
    // Snapshot for receipts, so they stay correct if seats are ever edited.
    seatLabels: {
      type: [String],
      validate: {
        validator(labels) {
          return labels.length === this.seatIds.length;
        },
        message: 'seatLabels must have one label per seat',
      },
    },
    totalInPaise: { type: Number, required: true, min: 0, validate: paise },
    status: { type: String, enum: BOOKING_STATUSES, default: 'pending' },

    // Filled in by the payment flow.
    paymentOrderId: { type: String, default: null },
    paymentId: { type: String, default: null },

    // A pending booking is abandoned after this time and its seats released.
    expiresAt: { type: Date, required: true },
    confirmedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

// Second line of defence: no two confirmed bookings may contain the same seat.
// seatIds is an array, so this is a multikey index and uniqueness is checked
// across every seat in every confirmed booking. Even if application code had a
// bug, MongoDB would reject the second booking with a duplicate key error.
bookingSchema.index(
  { seatIds: 1 },
  { unique: true, partialFilterExpression: { status: 'confirmed' } },
);
// "My bookings", newest first.
bookingSchema.index({ userId: 1, createdAt: -1 });
// Find the booking for an incoming payment.
bookingSchema.index(
  { paymentOrderId: 1 },
  { unique: true, partialFilterExpression: { paymentOrderId: { $type: 'string' } } },
);
// Sweeping expired pending bookings.
bookingSchema.index({ status: 1, expiresAt: 1 });

module.exports = mongoose.model('Booking', bookingSchema);
module.exports.MAX_SEATS_PER_BOOKING = MAX_SEATS_PER_BOOKING;
module.exports.BOOKING_STATUSES = BOOKING_STATUSES;
