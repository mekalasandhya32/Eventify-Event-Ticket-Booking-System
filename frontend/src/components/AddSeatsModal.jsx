import { useState } from "react";
import { errorMessage, eventsApi } from "../api/client";
import { useToast } from "../context/ToastContext";
import Modal from "./Modal";

export default function AddSeatsModal({ event, onClose, onSaved }) {
  const toast = useToast();
  const [seats, setSeats] = useState(10);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const updated = await eventsApi.addSeats(event.id, Number(seats));
      toast.success(`Added ${seats} seats. ${updated.seats_available} now available.`);
      onSaved(updated);
      onClose();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title={`Add seats: ${event.name}`} onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <p className="text-sm text-ink/60">Currently {event.seats_available} seats available.</p>
        <label className="block text-xs font-medium text-ink/60">Seats to add
          <input type="number" min="1" step="1" required value={seats} onChange={(e) => setSeats(e.target.value)}
            className="mt-1 w-full rounded-xl border border-ink/15 px-3 py-2 text-sm" />
        </label>
        {error && <p role="alert" className="rounded-lg bg-flare/10 px-3 py-2 text-sm font-medium text-flare">{error}</p>}
        <button disabled={busy} className="w-full rounded-full bg-gradient-to-r from-stub to-violet-600 py-3 font-bold text-white shadow-lg hover:shadow-xl hover:brightness-110 disabled:opacity-60">
          {busy ? "Adding…" : "Add seats"}
        </button>
      </form>
    </Modal>
  );
}
