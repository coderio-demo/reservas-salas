import type { Booking, Room, Site } from '../../shared/types';

export const sites: Site[] = [
  { id: 'lima', name: 'Lima', timeZone: 'America/Lima', openHour: 8, closeHour: 20 },
  { id: 'santiago', name: 'Santiago', timeZone: 'America/Santiago', openHour: 9, closeHour: 18 },
];

export const rooms: Room[] = [
  { id: 'lima-andes', siteId: 'lima', name: 'Andes', capacity: 8, floor: 2 },
  { id: 'lima-pacifico', siteId: 'lima', name: 'Pacífico', capacity: 12, floor: 2 },
  { id: 'lima-amazonas', siteId: 'lima', name: 'Amazonas', capacity: 4, floor: 3 },
  { id: 'lima-titicaca', siteId: 'lima', name: 'Titicaca', capacity: 20, floor: 4 },
  { id: 'scl-mapocho', siteId: 'santiago', name: 'Mapocho', capacity: 6, floor: 1 },
  { id: 'scl-cordillera', siteId: 'santiago', name: 'Cordillera', capacity: 10, floor: 3 },
];

export const bookings: Booking[] = [
  {
    id: 'b-001',
    roomId: 'lima-andes',
    title: 'Revisión semanal de producto',
    organizer: 'marcela.rojas@example.com',
    start: '2026-12-01T14:00:00.000Z',
    end: '2026-12-01T16:00:00.000Z',
  },
  {
    id: 'b-002',
    roomId: 'lima-pacifico',
    title: 'Planificación de sprint',
    organizer: 'diego.paredes@example.com',
    start: '2026-12-01T15:00:00.000Z',
    end: '2026-12-01T16:30:00.000Z',
  },
  {
    id: 'b-003',
    roomId: 'lima-amazonas',
    title: 'Entrevista con candidata',
    organizer: 'rrhh@example.com',
    start: '2026-12-01T18:00:00.000Z',
    end: '2026-12-01T19:00:00.000Z',
  },
  {
    id: 'b-004',
    roomId: 'lima-titicaca',
    title: 'Cierre mensual con finanzas',
    organizer: 'lucia.vargas@example.com',
    start: '2026-12-02T00:30:00.000Z',
    end: '2026-12-02T01:00:00.000Z',
  },
  {
    id: 'b-005',
    roomId: 'scl-mapocho',
    title: 'Demo a cliente',
    organizer: 'andres.soto@example.com',
    start: '2026-12-01T13:00:00.000Z',
    end: '2026-12-01T14:00:00.000Z',
  },
  {
    id: 'b-006',
    roomId: 'lima-andes',
    title: 'Sincronización de soporte',
    organizer: 'soporte@example.com',
    start: '2026-12-01T19:00:00.000Z',
    end: '2026-12-01T20:00:00.000Z',
  },
  {
    id: 'b-007',
    roomId: 'lima-andes',
    title: 'Capacitación de seguridad',
    organizer: 'marcela.rojas@example.com',
    start: '2026-12-02T15:00:00.000Z',
    end: '2026-12-02T16:00:00.000Z',
  },
];
