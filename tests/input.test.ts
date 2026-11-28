import { describe, expect, it } from 'vitest';
import { parseNewBooking } from '../src/server/booking/input';

const valid = {
  roomId: 'lima-andes',
  title: '  Reunión  ',
  organizer: 'alguien@example.com',
  start: '2026-12-01T15:00:00Z',
  end: '2026-12-01T16:00:00Z',
};

describe('parseNewBooking', () => {
  it('normalizes a valid body', () => {
    const result = parseNewBooking(valid);
    expect(result).toEqual({
      ok: true,
      value: { ...valid, title: 'Reunión', start: '2026-12-01T15:00:00.000Z', end: '2026-12-01T16:00:00.000Z' },
    });
  });

  it('rejects a missing title', () => {
    const result = parseNewBooking({ ...valid, title: ' ' });
    expect(result).toMatchObject({ ok: false, field: 'title' });
  });

});
