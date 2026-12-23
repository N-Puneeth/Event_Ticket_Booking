const mongoose = require('mongoose');
const { paise } = require('./validators');

const CATEGORIES = ['concert', 'comedy', 'theatre', 'sports', 'conference', 'festival'];

// A price tier shown to buyers. Each seat copies its section's price when created.
const sectionSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, match: /^[a-z][a-z0-9-]*$/ },
    name: { type: String, required: true, trim: true, maxlength: 40 },
    priceInPaise: { type: Number, required: true, min: 0, validate: paise },
  },
  { _id: false },
);

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 120 },
    slug: {
      type: String,
      required: true,
      unique: true,
      match: [/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'slug must be lowercase words joined by hyphens'],
    },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    category: { type: String, required: true, enum: CATEGORIES },
    venue: {
      name: { type: String, required: true, trim: true, maxlength: 120 },
      city: { type: String, required: true, trim: true, maxlength: 60 },
    },
    startsAt: { type: Date, required: true },
    endsAt: {
      type: Date,
      required: true,
      validate: {
        validator(value) {
          return !this.startsAt || value > this.startsAt;
        },
        message: 'endsAt must be after startsAt',
      },
    },
    status: { type: String, enum: ['published', 'cancelled'], default: 'published' },
    sections: {
      type: [sectionSchema],
      validate: {
        validator(sections) {
          const keys = sections.map((section) => section.key);
          return sections.length > 0 && new Set(keys).size === keys.length;
        },
        message: 'an event needs at least one section, and section keys must be unique',
      },
    },
  },
  { timestamps: true },
);

// Listing upcoming events, optionally by city.
eventSchema.index({ status: 1, startsAt: 1 });
eventSchema.index({ 'venue.city': 1, startsAt: 1 });

module.exports = mongoose.model('Event', eventSchema);
module.exports.CATEGORIES = CATEGORIES;
