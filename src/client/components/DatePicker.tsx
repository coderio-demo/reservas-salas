import { addDays } from '../../shared/zone';
import { formatDayLabel } from '../lib/format';

interface Props {
  value: string;
  onChange: (date: string) => void;
}

export function DatePicker({ value, onChange }: Props) {
  return (
    <div className="date-picker">
      <button type="button" onClick={() => onChange(addDays(value, -1))}>
        Día anterior
      </button>
      <input
        type="date"
        aria-label="Fecha"
        value={value}
        onChange={(e) => e.target.value && onChange(e.target.value)}
      />
      <button type="button" onClick={() => onChange(addDays(value, 1))}>
        Día siguiente
      </button>
      <span className="date-label">{formatDayLabel(value)}</span>
    </div>
  );
}
