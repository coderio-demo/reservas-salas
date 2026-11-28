export interface Site {
  id: string;
  name: string;
  timeZone: string;
  openHour: number;
  closeHour: number;
}

export interface Room {
  id: string;
  siteId: string;
  name: string;
  capacity: number;
  floor: number;
}

export interface Booking {
  id: string;
  roomId: string;
  title: string;
  organizer: string;
  /** Instante de inicio, ISO 8601 en UTC. */
  start: string;
  /** Instante de fin, ISO 8601 en UTC. */
  end: string;
}

export interface NewBooking {
  roomId: string;
  title: string;
  organizer: string;
  start: string;
  end: string;
}

export interface RoomDay {
  room: Room;
  bookings: Booking[];
}

export interface CalendarResponse {
  date: string;
  timeZone: string;
  rooms: RoomDay[];
}

export interface SitesResponse {
  sites: Site[];
  today: Record<string, string>;
}

export interface ApiError {
  error: { code: string; message: string };
}
