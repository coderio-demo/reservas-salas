import { useState } from 'react';
import type { Booking } from '../../shared/types';
import { formatRange } from '../lib/format';

interface Props {
  booking: Booking;
  timeZone: string;
  onCancel: (id: string) => Promise<void>;
}

export function BookingItem({ booking, timeZone, onCancel }: Props) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  const cancel = async () => {
    setBusy(true);
    try {
      await onCancel(booking.id);
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  };

  return (
    <li className="booking">
      <div>
        <strong>{formatRange(booking.start, booking.end, timeZone)}</strong>
        <span className="booking-title">{booking.title}</span>
        <span className="muted">{booking.organizer}</span>
      </div>
      {confirming ? (
        <div className="actions">
          <button type="button" onClick={cancel} disabled={busy}>
            Confirmar cancelación
          </button>
          <button type="button" onClick={() => setConfirming(false)} disabled={busy}>
            Volver
          </button>
        </div>
      ) : (
        <button type="button" onClick={() => setConfirming(true)}>
          Cancelar reserva
        </button>
      )}
    </li>
  );
}
