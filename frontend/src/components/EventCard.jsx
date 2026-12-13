import { formatDate, formatPrice, formatTime, themeFor } from "../utils/format";

/** A ticket-shaped card: coloured by category, details on the left, tear-off stub on the right. */
export default function EventCard({ event, onBook, index = 0 }) {
  const theme = themeFor(event.category);
  const disabled = event.is_sold_out || event.has_started;
  const label = event.has_started ? "Started" : event.is_sold_out ? "Sold out" : "Book now";
  const lowStock = !disabled && event.seats_available <= 10;

  return (
    <div
      className="fade-up group drop-shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:drop-shadow-2xl"
      style={{ animationDelay: `${Math.min(index, 8) * 70}ms` }}
    >
      <article className="ticket flex flex-col bg-white sm:flex-row" style={{ "--stub-x": "72%", "--stub-y": "64%" }}>
        <div className="flex flex-1 gap-4 p-5 sm:pr-4">
          <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${theme.tile} text-2xl shadow-md transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110`}>
            {theme.icon}
          </div>
          <div className="min-w-0">
            <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${theme.pill}`}>{event.category}</span>
            <h3 className="mt-1 font-display text-xl font-bold leading-tight">{event.name}</h3>
            <p className="mt-1 text-sm text-ink/60">📍 {event.venue}</p>
            <p className="mt-2 text-sm font-medium">🗓️ {formatDate(event.starts_at)} <span className="text-ink/40">·</span> {formatTime(event.starts_at)}</p>
            <p className="mt-1 text-xs text-ink/40">Code {event.code}</p>
          </div>
        </div>

        <div className={`flex items-center justify-between gap-3 border-t-2 border-dashed border-white/40 bg-gradient-to-br ${theme.grad} p-5 text-white sm:w-48 sm:flex-col sm:items-stretch sm:justify-center sm:border-l-2 sm:border-t-0`}>
          <div>
            <p className="font-display text-2xl font-extrabold">{formatPrice(event.price)}</p>
            <p className={`text-xs ${lowStock ? "font-bold text-yellow-200" : "text-white/80"}`}>
              {event.is_sold_out ? "No seats left" : lowStock ? `🔥 Only ${event.seats_available} left` : `${event.seats_available} seats left`}
            </p>
          </div>
          <button
            onClick={() => onBook(event)} disabled={disabled}
            className="rounded-full bg-white px-5 py-2 text-sm font-bold text-ink shadow-md hover:scale-105 hover:shadow-xl disabled:cursor-not-allowed disabled:bg-white/25 disabled:text-white/70 disabled:shadow-none"
          >
            {label}
          </button>
        </div>
      </article>
    </div>
  );
}
