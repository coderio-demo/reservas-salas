import type { Booking, NewBooking } from '../../shared/types';

/** Devuelve la reserva de la misma sala con la que choca la nueva, o null si está libre. */
export function findConflict(existing: Booking[], candidate: NewBooking): Booking | null {
  const candidateStart = Date.parse(candidate.start);
  const candidateEnd = Date.parse(candidate.end);

  for (const booking of existing) {
    if (booking.roomId !== candidate.roomId) continue;
    if (candidateStart < Date.parse(booking.end) && Date.parse(booking.start) < candidateEnd) {
      return booking;
    }
  }
  return null;
}
