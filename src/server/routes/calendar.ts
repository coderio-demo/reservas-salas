import { Router } from 'express';
import type { CalendarResponse } from '../../shared/types';
import type { AppContext } from '../app';
import { groupByDay } from '../booking/calendar';
import { sendError } from '../http/errors';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function calendarRouter({ store }: AppContext): Router {
  const router = Router();

  router.get('/', (req, res) => {
    const site = store.getSite(String(req.query.siteId ?? ''));
    if (!site) return sendError(res, 404, 'site_not_found', 'La sede no existe.');

    const date = String(req.query.date ?? '');
    if (!DATE_PATTERN.test(date)) {
      return sendError(res, 400, 'invalid_date', 'La fecha debe tener el formato AAAA-MM-DD.');
    }

    const rooms = store.listRooms(site.id);
    const byDay = groupByDay(store.listBookings(rooms.map((r) => r.id)), site.timeZone);
    const ofDay = byDay.get(date) ?? [];

    const body: CalendarResponse = {
      date,
      timeZone: site.timeZone,
      rooms: rooms.map((room) => ({
        room,
        bookings: ofDay.filter((b) => b.roomId === room.id),
      })),
    };
    res.json(body);
  });

  return router;
}
