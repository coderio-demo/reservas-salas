import type { ApiError, Booking, CalendarResponse, NewBooking, SitesResponse } from '../shared/types';

export class ApiRequestError extends Error {
  constructor(
    message: string,
    readonly code: string,
  ) {
    super(message);
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  });
  if (response.status === 204) return undefined as T;
  const body = await response.json();
  if (!response.ok) {
    const { error } = body as ApiError;
    throw new ApiRequestError(error.message, error.code);
  }
  return body as T;
}

export const api = {
  sites: () => request<SitesResponse>('/api/sites'),
  calendar: (siteId: string, date: string) =>
    request<CalendarResponse>(`/api/calendar?siteId=${encodeURIComponent(siteId)}&date=${date}`),
  createBooking: (input: NewBooking) =>
    request<Booking>('/api/bookings', { method: 'POST', body: JSON.stringify(input) }),
  cancelBooking: (id: string) => request<void>(`/api/bookings/${id}`, { method: 'DELETE' }),
};
