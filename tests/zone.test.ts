import { describe, expect, it } from 'vitest';
import { addDays, localTime, zonedToUtc } from '../src/shared/zone';

describe('zone', () => {
  it('converts an instant to local time in Lima', () => {
    expect(localTime('2026-12-01T15:30:00.000Z', 'America/Lima')).toBe('10:30');
  });

  it('uses the daylight saving offset in Santiago', () => {
    expect(localTime('2026-12-01T13:00:00.000Z', 'America/Santiago')).toBe('10:00');
    expect(localTime('2026-07-01T13:00:00.000Z', 'America/Santiago')).toBe('09:00');
  });

  it('converts local civil time to UTC', () => {
    expect(zonedToUtc('2026-12-01', '09:00', 'America/Lima')).toBe('2026-12-01T14:00:00.000Z');
    expect(zonedToUtc('2026-12-01', '09:00', 'America/Santiago')).toBe('2026-12-01T12:00:00.000Z');
  });

  it('adds days across month boundaries', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });
});
