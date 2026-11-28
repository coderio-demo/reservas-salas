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

  it('cancels a future booking and answers 404 afterwards', async () => {
    expect((await fetch(`${base}/api/bookings/b-007`, { method: 'DELETE' })).status).toBe(204);
    expect((await fetch(`${base}/api/bookings/b-007`, { method: 'DELETE' })).status).toBe(404);
  });

});
