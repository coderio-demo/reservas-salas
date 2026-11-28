import { describe, expect, it } from 'vitest';
import { checkCancellation } from '../src/server/booking/cancel';
import { booking } from './helpers';

const upcoming = booking({ start: '2026-12-01T14:00:00.000Z', end: '2026-12-01T15:00:00.000Z' });

describe('checkCancellation', () => {
  it('allows cancelling a future booking', () => {
    expect(checkCancellation(upcoming, new Date('2026-11-30T12:00:00.000Z'))).toEqual({ ok: true });
  });

  it('rejects cancelling a booking that already started', () => {
    expect(checkCancellation(upcoming, new Date('2026-12-01T14:30:00.000Z'))).toEqual({
      ok: false,
      reason: 'already_started',
    });
  });

});
