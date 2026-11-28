import type { Booking, Site } from '../src/shared/types';

export const lima: Site = { id: 'lima', name: 'Lima', timeZone: 'America/Lima', openHour: 8, closeHour: 20 };
export const santiago: Site = {
  id: 'santiago',
  name: 'Santiago',
  timeZone: 'America/Santiago',
  openHour: 9,
  closeHour: 18,
};

export function booking(partial: Partial<Booking> & Pick<Booking, 'start' | 'end'>): Booking {
  return {
    id: 'b-test',
    roomId: 'lima-andes',
    title: 'Reunión',
    organizer: 'alguien@example.com',
    ...partial,
  };
}
