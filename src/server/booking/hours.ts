import type { Site } from '../../shared/types';
import { localDate, localHour } from '../../shared/zone';

export type HoursCheck = { ok: true } | { ok: false; reason: 'crosses_midnight' | 'outside_hours' };

/** Comprueba que una reserva cae dentro del horario de oficina de la sede. */
export function checkOfficeHours(startIso: string, endIso: string, site: Site): HoursCheck {
  if (localDate(startIso, site.timeZone) !== localDate(endIso, site.timeZone)) {
    return { ok: false, reason: 'crosses_midnight' };
  }

  const startHour = localHour(startIso, site.timeZone);
  const endHour = localHour(endIso, site.timeZone);
  if (startHour < site.openHour || endHour > site.closeHour) {
    return { ok: false, reason: 'outside_hours' };
  }
  return { ok: true };
}
