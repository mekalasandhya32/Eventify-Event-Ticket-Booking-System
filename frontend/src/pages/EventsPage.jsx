import { useCallback, useEffect, useState } from "react";
import { errorMessage, eventsApi } from "../api/client";
import BookModal from "../components/BookModal";
import EventCard from "../components/EventCard";
import SearchFilters, { EMPTY_FILTERS } from "../components/SearchFilters";
import { SkeletonCards } from "../components/Spinner";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { formatPrice } from "../utils/format";

function Stat({ value, label }) {
  return (
    <div className="rounded-2xl bg-white/15 px-4 py-3 backdrop-blur">
      <p className="font-display text-2xl font-extrabold">{value}</p>
      <p className="text-xs text-white/75">{label}</p>
    </div>
  );
}

export default function EventsPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [events, setEvents] = useState([]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== ""));
      setEvents(Object.keys(params).length ? await eventsApi.search(params) : await eventsApi.list());
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [filters]); // eslint-disable-line react-hooks/exhaustive-deps

  // Debounce so typing in a field doesn't fire a request per keystroke.
  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  const handleBooked = (updated) => setEvents((list) => list.map((e) => (e.id === updated.id ? updated : e)));

  const cheapest = events.length ? Math.min(...events.map((e) => Number(e.price))) : null;
  const seatsTotal = events.reduce((n, e) => n + e.seats_available, 0);

  return (
    <>
      <section className="animated-gradient relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-stub via-violet-600 to-fuchsia-600 p-6 text-white shadow-xl sm:p-10">
        <span className="float absolute -right-4 -top-4 text-8xl opacity-20">🎟️</span>
        <span className="float absolute bottom-2 right-24 text-6xl opacity-20" style={{ animationDelay: "-4s" }}>🎶</span>
        <h1 className="fade-up relative font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
          What’s on, {user.name.split(" ")[0]}? ✨
        </h1>
        <p className="fade-up relative mt-2 max-w-xl text-white/85" style={{ animationDelay: "80ms" }}>
          Upcoming concerts, conferences, matches and plays. Pick one and grab your seats.
        </p>
        {!loading && (
          <div className="fade-up relative mt-6 grid max-w-md grid-cols-3 gap-3" style={{ animationDelay: "160ms" }}>
            <Stat value={events.length} label="events" />
            <Stat value={seatsTotal.toLocaleString("en-IN")} label="seats open" />
            <Stat value={cheapest === null ? "–" : formatPrice(cheapest)} label="from" />
          </div>
        )}
      </section>

      <SearchFilters filters={filters} onChange={setFilters} onReset={() => setFilters(EMPTY_FILTERS)} />

      <div className="mt-6">
        {loading ? (
          <SkeletonCards />
        ) : events.length === 0 ? (
          <div className="fade-up rounded-3xl border-2 border-dashed border-ink/15 py-16 text-center">
            <p className="text-4xl">🔍</p>
            <p className="mt-2 font-display text-xl font-bold">No events match</p>
            <p className="mt-1 text-sm text-ink/60">Try widening your dates or price range, or clear the filters.</p>
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-2">
            {events.map((e, i) => <EventCard key={e.id} event={e} index={i} onBook={setBooking} />)}
          </div>
        )}
      </div>

      {booking && <BookModal event={booking} onClose={() => setBooking(null)} onBooked={handleBooked} />}
    </>
  );
}
