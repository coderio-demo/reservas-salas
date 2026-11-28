import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/server/app';
import { MemoryStore } from '../src/server/store/memoryStore';

let server: Server;
let base: string;

beforeEach(async () => {
  const app = createApp({ store: new MemoryStore(), clock: () => new Date('2026-11-28T12:00:00.000Z') });
  await new Promise<void>((resolve) => {
    server = app.listen(0, () => resolve());
  });
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

afterEach(() => new Promise<void>((resolve) => server.close(() => resolve())));

const post = (body: unknown) =>
  fetch(`${base}/api/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

const roomBookings = async (roomId: string): Promise<unknown[]> => {
  const response = await fetch(`${base}/api/calendar?siteId=lima&date=2026-12-01`);
  const body = (await response.json()) as {
    rooms: Array<{ room: { id: string }; bookings: unknown[] }>;
  };
  const room = body.rooms.find((item) => item.room.id === roomId);
  if (!room) throw new Error(`No se encontró la sala ${roomId}.`);
  return room.bookings;
};

describe('API', () => {
  it('lists sites with the local date of each one', async () => {
    const body = await (await fetch(`${base}/api/sites`)).json();
    expect(body.sites).toHaveLength(2);
    expect(body.today.lima).toBe('2026-11-28');
  });

  it('returns the calendar of a site for a day', async () => {
    const body = await (await fetch(`${base}/api/calendar?siteId=lima&date=2026-12-01`)).json();
    expect(body.timeZone).toBe('America/Lima');
    const andes = body.rooms.find((r: { room: { id: string } }) => r.room.id === 'lima-andes');
    expect(andes.bookings.map((b: { id: string }) => b.id)).toEqual(['b-001', 'b-006']);
  });

  it('includes the late Lima booking on its local date with its UTC instants intact', async () => {
    const response = await fetch(`${base}/api/calendar?siteId=lima&date=2026-12-01`);
    const body = (await response.json()) as {
      rooms: Array<{ room: { id: string }; bookings: Array<Record<string, unknown>> }>;
    };
    const titicaca = body.rooms.find((item) => item.room.id === 'lima-titicaca');

    expect(titicaca?.bookings).toContainEqual(
      expect.objectContaining({
        title: 'Cierre mensual con finanzas',
        start: '2026-12-02T00:30:00.000Z',
        end: '2026-12-02T01:00:00.000Z',
      }),
    );
  });

  it('does not include the late Lima booking on the following UTC date', async () => {
    const response = await fetch(`${base}/api/calendar?siteId=lima&date=2026-12-02`);
    const body = (await response.json()) as {
      rooms: Array<{ room: { id: string }; bookings: Array<{ title: string }> }>;
    };
    const titicaca = body.rooms.find((item) => item.room.id === 'lima-titicaca');

    expect(titicaca?.bookings).not.toContainEqual(
      expect.objectContaining({ title: 'Cierre mensual con finanzas' }),
    );
  });

  it('creates a booking and then rejects the same slot', async () => {
    const payload = {
      roomId: 'lima-amazonas',
      title: 'Taller',
      organizer: 'alguien@example.com',
      start: '2026-12-03T15:00:00.000Z',
      end: '2026-12-03T16:00:00.000Z',
    };
    expect((await post(payload)).status).toBe(201);
    expect((await post(payload)).status).toBe(409);
  });

  it('creates a Lima booking during local office hours despite its later UTC time', async () => {
    const response = await post({
      roomId: 'lima-amazonas',
      title: 'Reunión de tarde',
      organizer: 'alguien@example.com',
      start: '2026-12-01T21:00:00.000Z',
      end: '2026-12-01T22:00:00.000Z',
      timeZone: 'UTC',
    });

    expect(response.status).toBe(201);
    expect(await response.json()).toMatchObject({
      title: 'Reunión de tarde',
      start: '2026-12-01T21:00:00.000Z',
      end: '2026-12-01T22:00:00.000Z',
    });
  });

  it('rejects a Lima booking before local opening time without creating it', async () => {
    const response = await post({
      roomId: 'lima-amazonas',
      title: 'Reunión de madrugada',
      organizer: 'alguien@example.com',
      start: '2026-12-01T08:00:00.000Z',
      end: '2026-12-01T09:00:00.000Z',
      timeZone: 'America/Santiago',
    });

    expect(response.status).toBe(422);
    expect(await response.json()).toEqual({
      error: {
        code: 'outside_office_hours',
        message: 'La sede Lima atiende de 8:00 a 20:00.',
      },
    });
    expect(await roomBookings('lima-amazonas')).not.toContainEqual(
      expect.objectContaining({ title: 'Reunión de madrugada' }),
    );
  });

  it.each([
    {
      title: 'Taller temprano',
      start: '2026-12-01T13:00:00.000Z',
      end: '2026-12-01T15:00:00.000Z',
    },
    {
      title: 'Taller tardío',
      start: '2026-12-01T15:00:00.000Z',
      end: '2026-12-01T17:00:00.000Z',
    },
    {
      title: 'Taller envolvente',
      start: '2026-12-01T13:00:00.000Z',
      end: '2026-12-01T17:00:00.000Z',
    },
    {
      title: 'Taller contenido',
      start: '2026-12-01T14:30:00.000Z',
      end: '2026-12-01T15:30:00.000Z',
    },
  ])('rejects $title without changing the existing booking', async ({ title, start, end }) => {
    const before = await roomBookings('lima-andes');
    expect(before).toContainEqual(
      expect.objectContaining({
        id: 'b-001',
        title: 'Revisión semanal de producto',
        start: '2026-12-01T14:00:00.000Z',
        end: '2026-12-01T16:00:00.000Z',
      }),
    );

    const response = await post({
      roomId: 'lima-andes',
      title,
      organizer: 'alguien@example.com',
      start,
      end,
    });
    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({
      error: {
        code: 'room_conflict',
        message: 'La sala ya está reservada de 09:00 a 11:00.',
      },
    });
    expect(await roomBookings('lima-andes')).toEqual(before);
  });

  it.each([
    {
      roomId: 'lima-andes',
      title: 'Reunión siguiente',
      start: '2026-12-01T16:00:00.000Z',
      end: '2026-12-01T17:00:00.000Z',
    },
    {
      roomId: 'lima-pacifico',
      title: 'Reunión en Pacífico',
      start: '2026-12-01T14:00:00.000Z',
      end: '2026-12-01T15:00:00.000Z',
    },
  ])('creates $title in a free slot', async ({ roomId, title, start, end }) => {
    const response = await post({ roomId, title, organizer: 'alguien@example.com', start, end });
    expect(response.status).toBe(201);
  });

  it('cancels a future booking and answers 404 afterwards', async () => {
    expect((await fetch(`${base}/api/bookings/b-007`, { method: 'DELETE' })).status).toBe(204);
    expect((await fetch(`${base}/api/bookings/b-007`, { method: 'DELETE' })).status).toBe(404);
  });

});
