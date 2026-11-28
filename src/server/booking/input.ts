import type { NewBooking } from '../../shared/types';

export type ParsedInput =
  | { ok: true; value: NewBooking }
  | { ok: false; field: string; message: string };

const MAX_TITLE = 80;

function text(value: unknown): string | null {
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : null;
}

function instant(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const ms = Date.parse(value);
  return Number.isNaN(ms) ? null : new Date(ms).toISOString();
}

/** Valida la forma del cuerpo recibido y normaliza los instantes a ISO UTC. */
export function parseNewBooking(body: unknown): ParsedInput {
  if (typeof body !== 'object' || body === null) {
    return { ok: false, field: 'body', message: 'El cuerpo de la solicitud no es válido.' };
  }
  const raw = body as Record<string, unknown>;

  const roomId = text(raw.roomId);
  if (!roomId) return { ok: false, field: 'roomId', message: 'Indica la sala.' };

  const title = text(raw.title);
  if (!title) return { ok: false, field: 'title', message: 'Indica el motivo de la reunión.' };
  if (title.length > MAX_TITLE) {
    return { ok: false, field: 'title', message: `El motivo admite hasta ${MAX_TITLE} caracteres.` };
  }

  const organizer = text(raw.organizer);
  if (!organizer) return { ok: false, field: 'organizer', message: 'Indica quién organiza.' };

  const start = instant(raw.start);
  if (!start) return { ok: false, field: 'start', message: 'La hora de inicio no es válida.' };

  const end = instant(raw.end);
  if (!end) return { ok: false, field: 'end', message: 'La hora de fin no es válida.' };

  return { ok: true, value: { roomId, title, organizer, start, end } };
}
