import { Router } from 'express';
import type { AppContext } from '../app';

export function roomsRouter({ store }: AppContext): Router {
  const router = Router();

  router.get('/', (req, res) => {
    const siteId = typeof req.query.siteId === 'string' ? req.query.siteId : undefined;
    res.json({ rooms: store.listRooms(siteId) });
  });

  return router;
}
