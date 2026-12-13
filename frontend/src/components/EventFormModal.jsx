import { useState } from "react";
import { errorMessage, eventsApi } from "../api/client";
import { CATEGORIES, toLocalInput } from "../utils/format";
import Modal from "./Modal";

const input = "mt-1 w-full rounded-xl border border-ink/15 px-3 py-2 text-sm focus:border-stub";

/** Create (no `event`) or edit (with `event`) form for admins. */
export default function EventFormModal({ event, onClose, onSaved }) {
  const editing = !!event;
  const [form, setForm] = useState({
    code: event?.code ?? "",
    name: event?.name ?? "",
    venue: event?.venue ?? "",
    category: event?.category ?? CATEGORIES[0],
    starts_at: event ? toLocalInput(event.starts_at) : "",
    price: event?.price ?? "",
    seats_available: event?.seats_available ?? "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const payload = {
      ...form,
      starts_at: new Date(form.starts_at).toISOString(),
      price: form.price,
      seats_available: parseInt(form.seats_available, 10),
    };
    try {
      const saved = editing ? await eventsApi.update(event.id, payload) : await eventsApi.create(payload);
      onSaved(saved, editing);
      onClose();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title={editing ? "Edit event" : "Add event"} onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <label className="text-xs font-medium text-ink/60">Event code
            <input required className={input} value={form.code} onChange={set("code")} placeholder="CONC-010" />
          </label>
          <label className="text-xs font-medium text-ink/60">Category
            <select className={input} value={form.category} onChange={set("category")}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
        </div>
        <label className="block text-xs font-medium text-ink/60">Name
          <input required className={input} value={form.name} onChange={set("name")} />
        </label>
        <label className="block text-xs font-medium text-ink/60">Venue
          <input required className={input} value={form.venue} onChange={set("venue")} />
        </label>
        <label className="block text-xs font-medium text-ink/60">Date and time
          <input required type="datetime-local" className={input} value={form.starts_at} onChange={set("starts_at")} />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-xs font-medium text-ink/60">Ticket price (₹)
            <input required type="number" min="0" step="0.01" className={input} value={form.price} onChange={set("price")} />
          </label>
          <label className="text-xs font-medium text-ink/60">Seats available
            <input required type="number" min="0" step="1" className={input} value={form.seats_available} onChange={set("seats_available")} />
          </label>
        </div>
        {error && <p role="alert" className="rounded-lg bg-flare/10 px-3 py-2 text-sm font-medium text-flare">{error}</p>}
        <button disabled={busy} className="w-full rounded-full bg-gradient-to-r from-stub to-violet-600 py-3 font-bold text-white shadow-lg hover:shadow-xl hover:brightness-110 disabled:opacity-60">
          {busy ? "Saving…" : editing ? "Save changes" : "Create event"}
        </button>
      </form>
    </Modal>
  );
}
