import { describe, expect, it } from 'vitest';
import { findConflict } from '../src/server/booking/overlap';
import { booking } from './helpers';

const existing = [
  booking({ id: 'b-1', start: '2026-12-01T14:00:00.000Z', end: '2026-12-01T16:00:00.000Z' }),
];

const candidate = (start: string, end: string, roomId = 'lima-andes') => ({
  roomId,
  title: 'Nueva',
  organizer: 'alguien@example.com',
  start,
  end,
});

describe('findConflict', () => {
  it('detects a new booking from 08:00 to 10:00 that overlaps 09:00 to 11:00', () => {
    const conflict = findConflict(existing, candidate('2026-12-01T13:00:00.000Z', '2026-12-01T15:00:00.000Z'));
    expect(conflict?.id).toBe('b-1');
  });

  it('detects a new booking from 10:00 to 12:00 that overlaps 09:00 to 11:00', () => {
    const conflict = findConflict(existing, candidate('2026-12-01T15:00:00.000Z', '2026-12-01T17:00:00.000Z'));
    expect(conflict?.id).toBe('b-1');
  });

  it('detects a new booking from 08:00 to 12:00 that wraps 09:00 to 11:00', () => {
    const conflict = findConflict(existing, candidate('2026-12-01T13:00:00.000Z', '2026-12-01T17:00:00.000Z'));
    expect(conflict?.id).toBe('b-1');
  });

  it('detects a new booking from 09:30 to 10:30 contained in 09:00 to 11:00', () => {
    const conflict = findConflict(existing, candidate('2026-12-01T14:30:00.000Z', '2026-12-01T15:30:00.000Z'));
    expect(conflict?.id).toBe('b-1');
  });

  it('detects a booking that starts inside an existing one', () => {
    const conflict = findConflict(existing, candidate('2026-12-01T15:00:00.000Z', '2026-12-01T17:00:00.000Z'));
    expect(conflict?.id).toBe('b-1');
  });

  it('detects a booking with the same start', () => {
    const conflict = findConflict(existing, candidate('2026-12-01T14:00:00.000Z', '2026-12-01T14:30:00.000Z'));
    expect(conflict?.id).toBe('b-1');
  });

  it('allows back-to-back bookings', () => {
    expect(findConflict(existing, candidate('2026-12-01T16:00:00.000Z', '2026-12-01T17:00:00.000Z'))).toBeNull();
    expect(findConflict(existing, candidate('2026-12-01T13:00:00.000Z', '2026-12-01T14:00:00.000Z'))).toBeNull();
  });

  it('ignores bookings in other rooms', () => {
    const other = candidate('2026-12-01T15:00:00.000Z', '2026-12-01T15:30:00.000Z', 'lima-pacifico');
    expect(findConflict(existing, other)).toBeNull();
  });
});
