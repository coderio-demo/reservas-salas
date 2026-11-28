import express, { type Express } from 'express';
import { bookingsRouter } from './routes/bookings';
import { calendarRouter } from './routes/calendar';
import { roomsRouter } from './routes/rooms';
import { sitesRouter } from './routes/sites';
import { MemoryStore } from './store/memoryStore';

export interface AppContext {
  store: MemoryStore;
  clock: () => Date;
}

export interface AppOptions {
  store?: MemoryStore;
  clock?: () => Date;
  staticDir?: string;
}

export function createApp(options: AppOptions = {}): Express {
  const ctx: AppContext = {
    store: options.store ?? new MemoryStore(),
    clock: options.clock ?? (() => new Date()),
  };

  const app = express();
  app.use(express.json());
  app.use('/api/sites', sitesRouter(ctx));
  app.use('/api/rooms', roomsRouter(ctx));
  app.use('/api/calendar', calendarRouter(ctx));
  app.use('/api/bookings', bookingsRouter(ctx));

  if (options.staticDir) app.use(express.static(options.staticDir));
  return app;
}
