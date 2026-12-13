import { useState } from "react";
import { errorMessage, eventsApi } from "../api/client";
import { useToast } from "../context/ToastContext";
import { formatDateTime, formatPrice } from "../utils/format";
import Modal from "./Modal";

export default function BookModal({ event, onClose, onBooked }) {
  const toast = useToast();
  const [tickets, setTickets] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const max = event.seats_available;
  const total = Number(event.price) * tickets;
  const clamp = (n) => Math.min(Math.max(1, n), max);

  const confirm = async () => {
    setBusy(true);
    setError("");
    try {
      const data = await eventsApi.book(event.id, tickets);
      toast.success(`Booked ${tickets} ticket${tickets > 1 ? "s" : ""} for ${event.name}.`);
      onBooked(data.event);
      onClose();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title={`Book: ${event.name}`} onClose={onClose}>
      <p className="text-sm text-ink/60">{event.venue}</p>
      <p className="text-sm text-ink/60">{formatDateTime(event.starts_at)}</p>

      <div className="mt-6 flex items-center justify-between">
        <span className="font-medium">Tickets</span>
        <div className="flex items-center gap-3">
          <button onClick={() => setTickets(clamp(tickets - 1))} disabled={tickets <= 1} aria-label="Fewer tickets"
            className="h-9 w-9 rounded-full border border-ink/20 text-lg disabled:opacity-30">−</button>
          <input
            aria-label="Number of tickets" type="number" min="1" max={max} value={tickets}
            onChange={(e) => setTickets(clamp(parseInt(e.target.value, 10) || 1))}
            className="w-14 rounded-lg border border-ink/20 py-1 text-center font-bold"
          />
          <button onClick={() => setTickets(clamp(tickets + 1))} disabled={tickets >= max} aria-label="More tickets"
            className="h-9 w-9 rounded-full border border-ink/20 text-lg disabled:opacity-30">+</button>
        </div>
      </div>
      <p className="mt-1 text-right text-xs text-ink/50">{max} seat{max !== 1 && "s"} available</p>

      <div className="mt-5 flex items-baseline justify-between rounded-2xl bg-paper px-4 py-3">
        <span className="text-sm text-ink/60">{tickets} × {formatPrice(event.price)}</span>
        <span className="font-display text-2xl font-extrabold">{total === 0 ? "Free" : formatPrice(total)}</span>
      </div>

      {error && <p role="alert" className="mt-3 rounded-lg bg-flare/10 px-3 py-2 text-sm font-medium text-flare">{error}</p>}

      <button onClick={confirm} disabled={busy}
        className="mt-5 w-full rounded-full bg-gradient-to-r from-stub to-violet-600 py-3 font-bold text-white shadow-lg hover:shadow-xl hover:brightness-110 disabled:opacity-60">
        {busy ? "Booking…" : "Confirm booking"}
      </button>
    </Modal>
  );
}
