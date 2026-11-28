import { useState, type FormEvent } from 'react';
import type { Room, Site } from '../../shared/types';
import { zonedToUtc } from '../../shared/zone';
import { api } from '../api';

interface Props {
  site: Site;
  rooms: Room[];
  date: string;
  onCreated: () => void;
  onError: (message: string | null) => void;
}

export function BookingForm({ site, rooms, date, onCreated, onError }: Props) {
  const [roomId, setRoomId] = useState(rooms[0]?.id ?? '');
  const [title, setTitle] = useState('');
  const [organizer, setOrganizer] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    onError(null);
    try {
      await api.createBooking({
        roomId: roomId || rooms[0]?.id,
        title,
        organizer,
        start: zonedToUtc(date, startTime, site.timeZone),
        end: zonedToUtc(date, endTime, site.timeZone),
      });
      setTitle('');
      onCreated();
    } catch (e) {
      onError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="booking-form" onSubmit={submit}>
      <h2>Nueva reserva</h2>
      <label className="field">
        Sala
        <select value={roomId} onChange={(e) => setRoomId(e.target.value)}>
          {rooms.map((room) => (
            <option key={room.id} value={room.id}>
              {room.name}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        Motivo
        <input value={title} onChange={(e) => setTitle(e.target.value)} required />
      </label>
      <label className="field">
        Organiza
        <input value={organizer} onChange={(e) => setOrganizer(e.target.value)} required />
      </label>
      <div className="row">
        <label className="field">
          Desde
          <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} required />
        </label>
        <label className="field">
          Hasta
          <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} required />
        </label>
      </div>
      <p className="muted">Horas de la sede {site.name} ({site.timeZone}).</p>
      <button type="submit" disabled={busy}>
        Reservar
      </button>
    </form>
  );
}
