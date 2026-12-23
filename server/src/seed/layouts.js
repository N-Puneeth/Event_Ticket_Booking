// Seat layout templates. Each section lists the rows it covers; every row has
// `seatsPerRow` seats numbered from 1. Prices are set per event, not here.

const LAYOUTS = {
  // 96 seats
  theatre: {
    seatsPerRow: 12,
    sections: [
      { key: 'premium', name: 'Premium', rows: ['A', 'B'] },
      { key: 'gold', name: 'Gold', rows: ['C', 'D', 'E'] },
      { key: 'silver', name: 'Silver', rows: ['F', 'G', 'H'] },
    ],
  },
  // 240 seats
  arena: {
    seatsPerRow: 20,
    sections: [
      { key: 'vip', name: 'VIP', rows: ['A', 'B'] },
      { key: 'gold', name: 'Gold', rows: ['C', 'D', 'E', 'F'] },
      { key: 'silver', name: 'Silver', rows: ['G', 'H', 'I', 'J', 'K', 'L'] },
    ],
  },
  // 60 seats
  club: {
    seatsPerRow: 10,
    sections: [
      { key: 'front', name: 'Front Tables', rows: ['A', 'B'] },
      { key: 'standard', name: 'Standard', rows: ['C', 'D', 'E', 'F'] },
    ],
  },
  // 140 seats
  hall: {
    seatsPerRow: 14,
    sections: [
      { key: 'front', name: 'Front Rows', rows: ['A', 'B', 'C'] },
      { key: 'general', name: 'General', rows: ['D', 'E', 'F', 'G', 'H', 'I', 'J'] },
    ],
  },
};

// The `sections` array stored on an Event: layout sections with this event's prices.
function buildSections(layout, prices) {
  return layout.sections.map(({ key, name }) => {
    if (!Number.isInteger(prices[key])) {
      throw new Error(`Missing or non-integer price for section "${key}"`);
    }
    return { key, name, priceInPaise: prices[key] };
  });
}

// One Seat document per seat, e.g. { label: 'C7', row: 'C', number: 7, ... }.
function buildSeats(eventId, layout, prices) {
  const seats = [];

  for (const section of layout.sections) {
    for (const row of section.rows) {
      for (let number = 1; number <= layout.seatsPerRow; number += 1) {
        seats.push({
          eventId,
          label: `${row}${number}`,
          row,
          number,
          section: section.key,
          priceInPaise: prices[section.key],
        });
      }
    }
  }

  return seats;
}

module.exports = { LAYOUTS, buildSections, buildSeats };
