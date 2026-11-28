import type { Booking, NewBooking, Site } from '../../shared/types';
import { localTime } from '../../shared/zone';
import { checkOfficeHours } from './hours';
import { findConflict } from './overlap';

export const MIN_MINUTES = 15;
export const MAX_MINUTES = 8 * 60;

export interface ValidationContext {
  site: Site;
  existing: Booking[];
  now: Date;
}

export type ValidationResult =
  | { ok: true }
  | { ok: false; status: number; code: string; message: string };

const fail = (status: number, code: string, message: string): ValidationResult => ({
  ok: false,
  status,
  code,
  message,
});

/** Reglas de negocio para aceptar una reserva nueva. */
export function validateNewBooking(input: NewBooking, ctx: ValidationContext): ValidationResult {
  const start = Date.parse(input.start);
  const end = Date.parse(input.end);
  const minutes = (end - start) / 60000;

  if (minutes <= 0) {
    return fail(400, 'invalid_range', 'La hora de fin debe ser posterior a la de inicio.');
  }
  if (minutes < MIN_MINUTES) {
    return fail(400, 'too_short', `La reserva mínima es de ${MIN_MINUTES} minutos.`);
  }
  if (minutes > MAX_MINUTES) {
    return fail(400, 'too_long', 'La reserva máxima es de 8 horas.');
  }
  if (start < ctx.now.getTime()) {
    return fail(422, 'in_the_past', 'No se puede reservar en el pasado.');
  }

  const hours = checkOfficeHours(input.start, input.end, ctx.site);
  if (!hours.ok) {
    return fail(
      422,
      'outside_office_hours',
      `La sede ${ctx.site.name} atiende de ${ctx.site.openHour}:00 a ${ctx.site.closeHour}:00.`,
    );
  }

  const conflict = findConflict(ctx.existing, input);
  if (conflict) {
    const from = localTime(conflict.start, ctx.site.timeZone);
    const to = localTime(conflict.end, ctx.site.timeZone);
    return fail(409, 'room_conflict', `La sala ya está reservada de ${from} a ${to}.`);
  }
  return { ok: true };
}
