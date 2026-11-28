import type { Site } from '../../shared/types';

export type HoursCheck = { ok: true } | { ok: false; reason: 'crosses_midnight' | 'outside_hours' };

/** Comprueba que una reserva cae dentro del horario de oficina de la sede. */
export function checkOfficeHours(startIso: string, endIso: string, site: Site): HoursCheck {
  const start = new Date(startIso);
  const end = new Date(endIso);

  if (start.toDateString() !== end.toDateString()) {
    return { ok: false, reason: 'crosses_midnight' };
  }

  const startHour = start.getHours() + start.getMinutes() / 60;
  const endHour = end.getHours() + end.getMinutes() / 60;
  if (startHour < site.openHour || endHour > site.closeHour) {
    return { ok: false, reason: 'outside_hours' };
  }
  return { ok: true };
}
