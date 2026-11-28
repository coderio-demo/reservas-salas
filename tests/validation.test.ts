import { describe, expect, it } from 'vitest';
import { validateNewBooking } from '../src/server/booking/validation';
import { booking, lima } from './helpers';

const now = new Date('2026-11-28T12:00:00.000Z');
const existing = [booking({ start: '2026-12-01T14:00:00.000Z', end: '2026-12-01T16:00:00.000Z' })];
const input = (start: string, end: string) => ({
  roomId: 'lima-andes',
  title: 'Nueva',
  organizer: 'alguien@example.com',
  start,
  end,
});

describe('validateNewBooking', () => {
  it('accepts a free slot', () => {
    const result = validateNewBooking(input('2026-12-01T17:00:00.000Z', '2026-12-01T18:00:00.000Z'), {
      site: lima,
      existing,
      now,
    });
    expect(result).toEqual({ ok: true });
  });

  it('rejects a reversed range', () => {
    const result = validateNewBooking(input('2026-12-01T18:00:00.000Z', '2026-12-01T17:00:00.000Z'), {
      site: lima,
      existing,
      now,
    });
    expect(result).toMatchObject({ ok: false, code: 'invalid_range' });
  });

  it('rejects bookings in the past', () => {
    const result = validateNewBooking(input('2026-11-27T15:00:00.000Z', '2026-11-27T16:00:00.000Z'), {
      site: lima,
      existing,
      now,
    });
    expect(result).toMatchObject({ ok: false, code: 'in_the_past' });
  });

  it('reports the conflicting slot in local time', () => {
    const result = validateNewBooking(input('2026-12-01T15:00:00.000Z', '2026-12-01T17:00:00.000Z'), {
      site: lima,
      existing,
      now,
    });
    expect(result).toMatchObject({
      ok: false,
      status: 409,
      code: 'room_conflict',
      message: 'La sala ya está reservada de 09:00 a 11:00.',
    });
  });
});
