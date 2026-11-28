import type { Booking } from '../../shared/types';

export type CancelCheck = { ok: true } | { ok: false; reason: 'already_started' };

/** Una reserva solo se puede cancelar antes de que empiece. */
export function checkCancellation(booking: Booking, now: Date): CancelCheck {
  if (Date.parse(booking.start) <= now.getTime()) {
    return { ok: false, reason: 'already_started' };
  }
  return { ok: true };
}
