import { describe, expect, it } from 'vitest';
import { checkOfficeHours } from '../src/server/booking/hours';
import { lima, santiago } from './helpers';

describe('checkOfficeHours', () => {
  it('accepts a midday meeting in Lima', () => {
    expect(checkOfficeHours('2026-12-01T15:00:00.000Z', '2026-12-01T16:00:00.000Z', lima)).toEqual({ ok: true });
  });

  it('rejects a meeting that ends after closing time', () => {
    const result = checkOfficeHours('2026-12-01T22:00:00.000Z', '2026-12-01T23:30:00.000Z', santiago);
    expect(result.ok).toBe(false);
  });

  it('rejects a meeting that spans two days', () => {
    const result = checkOfficeHours('2026-12-01T10:00:00.000Z', '2026-12-02T10:00:00.000Z', lima);
    expect(result).toEqual({ ok: false, reason: 'crosses_midnight' });
  });
});
