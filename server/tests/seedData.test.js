const { LAYOUTS, buildSections, buildSeats } = require('../src/seed/layouts');
const { DEMO_USERS, EVENTS } = require('../src/seed/data');

describe('seed data', () => {
  it('has 12 events with unique slugs in 12 different cities', () => {
    expect(EVENTS).toHaveLength(12);
    expect(new Set(EVENTS.map((e) => e.slug)).size).toBe(12);
    expect(new Set(EVENTS.map((e) => e.venue.city)).size).toBe(12);
  });

  it.each(EVENTS)('$slug has a valid layout, whole-paise prices and sane times', (event) => {
    const layout = LAYOUTS[event.layout];
    expect(layout).toBeDefined();

    const sections = buildSections(layout, event.prices);
    for (const section of sections) {
      expect(Number.isInteger(section.priceInPaise)).toBe(true);
      expect(section.priceInPaise).toBeGreaterThan(0);
    }
    expect(Object.keys(event.prices).sort()).toEqual(layout.sections.map((s) => s.key).sort());
    expect(new Date(event.endsAt).getTime()).toBeGreaterThan(new Date(event.startsAt).getTime());
  });

  it('has demo users with unique emails and one admin', () => {
    expect(new Set(DEMO_USERS.map((u) => u.email)).size).toBe(DEMO_USERS.length);
    expect(DEMO_USERS.filter((u) => u.role === 'admin')).toHaveLength(1);
  });
});

describe('buildSeats', () => {
  it.each(Object.entries(LAYOUTS))('%s layout gives every seat a unique label', (name, layout) => {
    const prices = Object.fromEntries(layout.sections.map((s) => [s.key, 10000]));
    const seats = buildSeats('event-id', layout, prices);
    const rowCount = layout.sections.reduce((sum, s) => sum + s.rows.length, 0);

    expect(seats).toHaveLength(rowCount * layout.seatsPerRow);
    expect(new Set(seats.map((s) => s.label)).size).toBe(seats.length);
  });

  it('copies the section price onto each seat', () => {
    const seats = buildSeats('event-id', LAYOUTS.club, { front: 150000, standard: 80000 });

    expect(seats.find((s) => s.label === 'A1')).toMatchObject({ section: 'front', priceInPaise: 150000 });
    expect(seats.find((s) => s.label === 'F10')).toMatchObject({ section: 'standard', priceInPaise: 80000 });
  });

  it('refuses a layout with a missing price', () => {
    expect(() => buildSections(LAYOUTS.club, { front: 150000 })).toThrow(/standard/);
  });
});
