import { Router } from 'express';
import type { SitesResponse } from '../../shared/types';
import { localDate } from '../../shared/zone';
import type { AppContext } from '../app';

export function sitesRouter({ store, clock }: AppContext): Router {
  const router = Router();

  router.get('/', (_req, res) => {
    const now = clock().toISOString();
    const sites = store.listSites();
    const today = Object.fromEntries(sites.map((s) => [s.id, localDate(now, s.timeZone)]));
    const body: SitesResponse = { sites, today };
    res.json(body);
  });

  return router;
}
