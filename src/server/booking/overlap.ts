import type { Booking, NewBooking } from '../../shared/types';

function startsDuring(candidate: NewBooking, existing: Booking): boolean {
  const start = Date.parse(candidate.start);
  return start >= Date.parse(existing.start) && start < Date.parse(existing.end);
}

/** Devuelve la reserva de la misma sala con la que choca la nueva, o null si está libre. */
export function findConflict(existing: Booking[], candidate: NewBooking): Booking | null {
  for (const booking of existing) {
    if (booking.roomId !== candidate.roomId) continue;
    if (startsDuring(candidate, booking)) return booking;
  }
  return null;
}
