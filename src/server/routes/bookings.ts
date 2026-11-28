import { Router } from 'express';
import { checkCancellation } from '../booking/cancel';
import { parseNewBooking } from '../booking/input';
import { validateNewBooking } from '../booking/validation';
import type { AppContext } from '../app';
import { sendError } from '../http/errors';

export function bookingsRouter({ store, clock }: AppContext): Router {
  const router = Router();

  router.post('/', (req, res) => {
    const parsed = parseNewBooking(req.body);
    if (!parsed.ok) return sendError(res, 400, 'invalid_input', parsed.message);

    const room = store.getRoom(parsed.value.roomId);
    if (!room) return sendError(res, 404, 'room_not_found', 'La sala no existe.');
    const site = store.getSite(room.siteId);
    if (!site) return sendError(res, 404, 'site_not_found', 'La sede no existe.');

    const result = validateNewBooking(parsed.value, {
      site,
      existing: store.listBookings([room.id]),
      now: clock(),
    });
    if (!result.ok) return sendError(res, result.status, result.code, result.message);

    res.status(201).json(store.addBooking(parsed.value));
  });

  router.delete('/:id', (req, res) => {
    const booking = store.getBooking(req.params.id);
    if (!booking) return sendError(res, 404, 'booking_not_found', 'La reserva no existe.');

    const check = checkCancellation(booking, clock());
    if (!check.ok) {
      return sendError(res, 409, check.reason, 'No se puede cancelar una reserva que ya comenzó.');
    }
    store.removeBooking(booking.id);
    res.status(204).end();
  });

  return router;
}
