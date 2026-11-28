import type { Booking } from '../../shared/types';

/** Agrupa las reservas por día (YYYY-MM-DD), ordenadas por hora de inicio. */
export function groupByDay(bookings: Booking[]): Map<string, Booking[]> {
  const days = new Map<string, Booking[]>();
  for (const booking of bookings) {
    const day = booking.start.slice(0, 10);
    const list = days.get(day);
    if (list) list.push(booking);
    else days.set(day, [booking]);
  }
  for (const list of days.values()) {
    list.sort((a, b) => Date.parse(a.start) - Date.parse(b.start));
  }
  return days;
}
