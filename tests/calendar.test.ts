import { describe, expect, it } from 'vitest';
import { groupByDay } from '../src/server/booking/calendar';
import { booking } from './helpers';

describe('groupByDay', () => {
  it('groups bookings by their day', () => {
    const days = groupByDay([
      booking({ id: 'a', start: '2026-12-01T15:00:00.000Z', end: '2026-12-01T16:00:00.000Z' }),
      booking({ id: 'b', start: '2026-12-02T15:00:00.000Z', end: '2026-12-02T16:00:00.000Z' }),
      booking({ id: 'c', start: '2026-12-01T17:00:00.000Z', end: '2026-12-01T18:00:00.000Z' }),
    ], 'America/Lima');
    expect([...days.keys()]).toEqual(['2026-12-01', '2026-12-02']);
    expect(days.get('2026-12-01')?.map((b) => b.id)).toEqual(['a', 'c']);
  });

  it('sorts each day by start time', () => {
    const days = groupByDay([
      booking({ id: 'late', start: '2026-12-01T19:00:00.000Z', end: '2026-12-01T20:00:00.000Z' }),
      booking({ id: 'early', start: '2026-12-01T13:00:00.000Z', end: '2026-12-01T14:00:00.000Z' }),
    ], 'America/Lima');
    expect(days.get('2026-12-01')?.map((b) => b.id)).toEqual(['early', 'late']);
  });

  it('groups an overnight booking by its local start date without changing its UTC instants', () => {
    const overnight = booking({
      id: 'overnight',
      roomId: 'lima-titicaca',
      title: 'Cierre mensual con finanzas',
      start: '2026-12-02T00:30:00.000Z',
      end: '2026-12-02T01:00:00.000Z',
    });
    const days = groupByDay([overnight], 'America/Lima');

    expect([...days.keys()]).toEqual(['2026-12-01']);
    expect(days.get('2026-12-01')).toEqual([overnight]);
    expect(days.get('2026-12-02')).toBeUndefined();
  });

});
