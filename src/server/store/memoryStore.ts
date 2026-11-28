import type { Booking, NewBooking, Room, Site } from '../../shared/types';
import { bookings as seedBookings, rooms as seedRooms, sites as seedSites } from './seed';

export class MemoryStore {
  private readonly sites: Site[];
  private readonly rooms: Room[];
  private bookings: Booking[];
  private counter = 100;

  constructor(seed = { sites: seedSites, rooms: seedRooms, bookings: seedBookings }) {
    this.sites = seed.sites.map((s) => ({ ...s }));
    this.rooms = seed.rooms.map((r) => ({ ...r }));
    this.bookings = seed.bookings.map((b) => ({ ...b }));
  }

  listSites(): Site[] {
    return this.sites;
  }

  getSite(id: string): Site | undefined {
    return this.sites.find((s) => s.id === id);
  }

  listRooms(siteId?: string): Room[] {
    return siteId ? this.rooms.filter((r) => r.siteId === siteId) : this.rooms;
  }

  getRoom(id: string): Room | undefined {
    return this.rooms.find((r) => r.id === id);
  }

  listBookings(roomIds?: string[]): Booking[] {
    return roomIds ? this.bookings.filter((b) => roomIds.includes(b.roomId)) : [...this.bookings];
  }

  getBooking(id: string): Booking | undefined {
    return this.bookings.find((b) => b.id === id);
  }

  addBooking(input: NewBooking): Booking {
    this.counter += 1;
    const booking: Booking = { id: `b-${this.counter}`, ...input };
    this.bookings.push(booking);
    return booking;
  }

  removeBooking(id: string): boolean {
    const before = this.bookings.length;
    this.bookings = this.bookings.filter((b) => b.id !== id);
    return this.bookings.length < before;
  }
}
