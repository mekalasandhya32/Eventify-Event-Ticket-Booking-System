import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { bookingsApi, errorMessage } from "../api/client";
import ConfirmModal from "../components/ConfirmModal";
import { SkeletonCards } from "../components/Spinner";
import { useToast } from "../context/ToastContext";
import { formatDateTime, formatPrice, themeFor } from "../utils/format";

const TABS = [
  { key: "all", label: "All" },
  { key: "confirmed", label: "Confirmed" },
  { key: "cancelled", label: "Cancelled" },
];

export default function MyBookingsPage() {
  const toast = useToast();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("all");
  const [toCancel, setToCancel] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    bookingsApi.mine().then(setBookings).catch((e) => toast.error(errorMessage(e))).finally(() => setLoading(false));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const confirmCancel = async () => {
    setCancelling(true);
    try {
      const updated = await bookingsApi.cancel(toCancel.id);
      setBookings((list) => list.map((x) => (x.id === toCancel.id ? updated : x)));
      toast.success("Booking cancelled. Your seats were released.");
      setToCancel(null);
    } catch (e) {
      toast.error(errorMessage(e));
      setToCancel(null);
    } finally {
      setCancelling(false);
    }
  };

  const shown = bookings.filter((b) => tab === "all" || b.status === tab);

  return (
    <>
      <h1 className="fade-up font-display text-4xl font-extrabold tracking-tight">My bookings 🎫</h1>

      <div className="mt-5 inline-flex rounded-full bg-white p-1 shadow-sm" role="tablist">
        {TABS.map((t) => (
          <button key={t.key} role="tab" aria-selected={tab === t.key} onClick={() => setTab(t.key)}
            className={`rounded-full px-4 py-1.5 text-sm font-bold ${tab === t.key ? "bg-ink text-white shadow" : "text-ink/60 hover:text-ink"}`}>
            {t.label}
            <span className="ml-1.5 text-xs opacity-60">{t.key === "all" ? bookings.length : bookings.filter((b) => b.status === t.key).length}</span>
          </button>
        ))}
      </div>

      <div className="mt-6">
        {loading ? (
          <SkeletonCards count={2} />
        ) : shown.length === 0 ? (
          <div className="fade-up rounded-3xl border-2 border-dashed border-ink/15 py-16 text-center">
            <p className="text-4xl">🎟️</p>
            <p className="mt-2 font-display text-xl font-bold">{bookings.length ? "Nothing in this tab" : "No bookings yet"}</p>
            <Link to="/" className="mt-4 inline-block rounded-full bg-gradient-to-r from-stub to-violet-600 px-6 py-2.5 text-sm font-bold text-white shadow-lg hover:shadow-xl">Browse events</Link>
          </div>
        ) : (
          <ul className="space-y-4">
            {shown.map((b, i) => {
              const theme = themeFor(b.event.category);
              const cancelled = b.status === "cancelled";
              return (
                <li key={b.id} className="fade-up overflow-hidden rounded-3xl bg-white shadow-sm transition-shadow hover:shadow-lg" style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}>
                  <div className="flex flex-col sm:flex-row">
                    <div className={`flex items-center justify-center bg-gradient-to-br ${cancelled ? "from-slate-300 to-slate-400" : theme.grad} px-6 py-4 text-4xl sm:w-28`}>
                      {cancelled ? "🚫" : theme.icon}
                    </div>
                    <div className="flex flex-1 flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className={`font-display text-lg font-bold ${cancelled ? "text-ink/50 line-through" : ""}`}>{b.event.name}</h2>
                          <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${cancelled ? "bg-slate-200 text-slate-600" : "bg-emerald-100 text-emerald-700"}`}>{b.status}</span>
                        </div>
                        <p className="text-sm text-ink/60">📍 {b.event.venue} · 🗓️ {formatDateTime(b.event.starts_at)}</p>
                        <p className="mt-2 text-sm"><strong>{b.tickets}</strong> ticket{b.tickets > 1 && "s"} · Total <strong>{formatPrice(b.total_price)}</strong></p>
                        <p className="text-xs text-ink/40">Booked {formatDateTime(b.booked_at)} · Booking #{b.id}</p>
                      </div>
                      {b.can_cancel && (
                        <button onClick={() => setToCancel(b)}
                          className="self-start rounded-full border-2 border-flare px-5 py-2 text-sm font-bold text-flare hover:bg-flare hover:text-white sm:self-center">
                          Cancel booking
                        </button>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {toCancel && (
        <ConfirmModal
          title="Cancel this booking?" danger busy={cancelling} confirmLabel="Yes, cancel it"
          message={`${toCancel.tickets} ticket(s) for "${toCancel.event.name}" will be cancelled and the seats released. This can't be undone.`}
          onConfirm={confirmCancel} onClose={() => setToCancel(null)}
        />
      )}
    </>
  );
}
