import { describe, expect, it } from 'vitest';
import { formatRange } from '../src/client/lib/format';

describe('formatRange', () => {
  it('presents the Lima late booking as 19:30–20:00 local time', () => {
    expect(
      formatRange('2026-12-02T00:30:00.000Z', '2026-12-02T01:00:00.000Z', 'America/Lima'),
    ).toBe('19:30 - 20:00');
  });
});
