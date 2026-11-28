import { useState } from 'react';
import { api } from './api';
import { BookingForm } from './components/BookingForm';
import { DatePicker } from './components/DatePicker';
import { DayCalendar } from './components/DayCalendar';
import { ErrorBanner } from './components/ErrorBanner';
import { SitePicker } from './components/SitePicker';
import { useCalendar } from './hooks/useCalendar';
import { useSites } from './hooks/useSites';

export function App() {
  const { data: sitesData, error: sitesError } = useSites();
  if (sitesError) return <ErrorBanner message={sitesError} />;
  if (!sitesData) return <p className="muted">Cargando sedes...</p>;
  return <Booking sitesData={sitesData} />;
}

function Booking({ sitesData }: { sitesData: NonNullable<ReturnType<typeof useSites>['data']> }) {
  const [siteId, setSiteId] = useState(sitesData.sites[0].id);
  const [date, setDate] = useState(sitesData.today[sitesData.sites[0].id]);
  const [actionError, setActionError] = useState<string | null>(null);
  const { data: calendar, error, reload } = useCalendar(siteId, date);

  const site = sitesData.sites.find((s) => s.id === siteId) ?? sitesData.sites[0];

  const changeSite = (id: string) => {
    setSiteId(id);
    setDate(sitesData.today[id]);
    setActionError(null);
  };

  const cancel = async (id: string) => {
    setActionError(null);
    try {
      await api.cancelBooking(id);
      reload();
    } catch (e) {
      setActionError((e as Error).message);
    }
  };

  return (
    <main className="layout">
      <header className="top">
        <h1>Reserva de salas</h1>
        <SitePicker sites={sitesData.sites} value={siteId} onChange={changeSite} />
      </header>
      <ErrorBanner message={actionError ?? error} />
      <div className="content">
        <section>
          <DatePicker value={date} onChange={setDate} />
          {calendar ? <DayCalendar calendar={calendar} onCancel={cancel} /> : <p>Cargando calendario...</p>}
        </section>
        <aside>
          {calendar && (
            <BookingForm
              key={siteId}
              site={site}
              rooms={calendar.rooms.map((r) => r.room)}
              date={date}
              onCreated={reload}
              onError={setActionError}
            />
          )}
        </aside>
      </div>
    </main>
  );
}
