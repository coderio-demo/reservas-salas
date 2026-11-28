import { describe, expect, it } from 'vitest';
import { checkOfficeHours } from '../src/server/booking/hours';
import { lima, santiago } from './helpers';

describe('checkOfficeHours', () => {
  it('accepts a midday meeting in Lima', () => {
    expect(checkOfficeHours('2026-12-01T15:00:00.000Z', '2026-12-01T16:00:00.000Z', lima)).toEqual({ ok: true });
  });

  it('accepts the inclusive office hour limits in Lima across UTC dates', () => {
    expect(checkOfficeHours('2026-12-01T13:00:00.000Z', '2026-12-02T01:00:00.000Z', lima)).toEqual({ ok: true });
  });

  it('accepts the inclusive office hour limits in Santiago', () => {
    expect(checkOfficeHours('2026-12-01T12:00:00.000Z', '2026-12-01T21:00:00.000Z', santiago)).toEqual({ ok: true });
  });

  it('rejects a meeting before opening time in Lima', () => {
    expect(checkOfficeHours('2026-12-01T08:00:00.000Z', '2026-12-01T09:00:00.000Z', lima)).toEqual({
      ok: false,
      reason: 'outside_hours',
    });
  });

  it('rejects a meeting that ends after closing time', () => {
    const result = checkOfficeHours('2026-12-01T22:00:00.000Z', '2026-12-01T23:30:00.000Z', santiago);
    expect(result.ok).toBe(false);
  });

  it('rejects a meeting that crosses local midnight within one UTC date', () => {
    expect(checkOfficeHours('2026-12-02T04:30:00.000Z', '2026-12-02T05:30:00.000Z', lima)).toEqual({
      ok: false,
      reason: 'crosses_midnight',
    });
  });

  it('rejects a meeting that spans two days', () => {
    const result = checkOfficeHours('2026-12-01T10:00:00.000Z', '2026-12-02T10:00:00.000Z', lima);
    expect(result).toEqual({ ok: false, reason: 'crosses_midnight' });
  });
});
