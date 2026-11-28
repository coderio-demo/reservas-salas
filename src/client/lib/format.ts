import { localTime } from '../../shared/zone';

export function formatRange(start: string, end: string, timeZone: string): string {
  return `${localTime(start, timeZone)} - ${localTime(end, timeZone)}`;
}

export function formatDayLabel(date: string): string {
  const [year, month, day] = date.split('-').map(Number);
  return new Intl.DateTimeFormat('es', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, month - 1, day)));
}
