import type { Booking } from '../../shared/types';
import { localDate } from '../../shared/zone';

/** Agrupa las reservas por día (YYYY-MM-DD), ordenadas por hora de inicio. */
export function groupByDay(bookings: Booking[], timeZone: string): Map<string, Booking[]> {
  const days = new Map<string, Booking[]>();
  for (const booking of bookings) {
    const day = localDate(booking.start, timeZone);
    const list = days.get(day);
    if (list) list.push(booking);
    else days.set(day, [booking]);
  }
  for (const list of days.values()) {
    list.sort((a, b) => Date.parse(a.start) - Date.parse(b.start));
  }
  return days;
}
