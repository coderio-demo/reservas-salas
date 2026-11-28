import type { CalendarResponse } from '../../shared/types';
import { BookingItem } from './BookingItem';

interface Props {
  calendar: CalendarResponse;
  onCancel: (id: string) => Promise<void>;
}

export function DayCalendar({ calendar, onCancel }: Props) {
  return (
    <div className="calendar">
      {calendar.rooms.map(({ room, bookings }) => (
        <section key={room.id} className="room-card">
          <header>
            <h3>{room.name}</h3>
            <span className="muted">
              {room.capacity} personas, piso {room.floor}
            </span>
          </header>
          {bookings.length === 0 ? (
            <p className="muted">Sin reservas este día.</p>
          ) : (
            <ul>
              {bookings.map((booking) => (
                <BookingItem
                  key={booking.id}
                  booking={booking}
                  timeZone={calendar.timeZone}
                  onCancel={onCancel}
                />
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}
