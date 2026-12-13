import { useEffect, useState } from "react";
import { errorMessage, eventsApi } from "../api/client";
import AddSeatsModal from "../components/AddSeatsModal";
import EventFormModal from "../components/EventFormModal";
import Spinner from "../components/Spinner";
import { useToast } from "../context/ToastContext";
import ConfirmModal from "../components/ConfirmModal";
import { formatDateTime, formatPrice, themeFor } from "../utils/format";

export default function AdminPage() {
  const toast = useToast();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formFor, setFormFor] = useState(null); // null | "new" | event
  const [seatsFor, setSeatsFor] = useState(null);
  const [toDelete, setToDelete] = useState(null);

  useEffect(() => {
    eventsApi.list().then(setEvents).catch((e) => toast.error(errorMessage(e))).finally(() => setLoading(false));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const sortByDate = (list) => [...list].sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at));

  const saved = (event, wasEdit) => {
    setEvents((list) => sortByDate(wasEdit ? list.map((e) => (e.id === event.id ? event : e)) : [...list, event]));
    toast.success(wasEdit ? "Event updated." : "Event created.");
  };

  const remove = async () => {
    const event = toDelete;
    try {
      await eventsApi.remove(event.id);
      setEvents((list) => list.filter((e) => e.id !== event.id));
      toast.success("Event deleted.");
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setToDelete(null);
    }
  };

  const stats = [
    { icon: "🎪", label: "Upcoming events", value: events.length, tone: "from-stub to-blue-600" },
    { icon: "💺", label: "Seats available", value: events.reduce((n, e) => n + e.seats_available, 0).toLocaleString("en-IN"), tone: "from-emerald-500 to-teal-600" },
    { icon: "🔥", label: "Sold out", value: events.filter((e) => e.is_sold_out).length, tone: "from-flare to-rose-600" },
    { icon: "🏷️", label: "Categories", value: new Set(events.map((e) => e.category)).size, tone: "from-fuchsia-500 to-violet-600" },
  ];

  const btn = "rounded-full border px-3 py-1 text-xs font-bold";

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-extrabold tracking-tight">Manage events</h1>
          <p className="mt-1 text-ink/60">Add, edit and remove events, or open up more seats.</p>
        </div>
        <button onClick={() => setFormFor("new")} className="rounded-full bg-gradient-to-r from-stub to-violet-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg hover:shadow-xl hover:brightness-110">
          ＋ Add event
        </button>
      </div>

      {!loading && (
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map((st, i) => (
            <div key={st.label} className={`fade-up rounded-2xl bg-gradient-to-br ${st.tone} p-4 text-white shadow-md transition-transform hover:-translate-y-1`} style={{ animationDelay: `${i * 70}ms` }}>
              <p className="text-2xl">{st.icon}</p>
              <p className="mt-1 font-display text-2xl font-extrabold">{st.value}</p>
              <p className="text-xs text-white/80">{st.label}</p>
            </div>
          ))}
        </div>
      )}

      <div className="mt-6">
        {loading ? <Spinner /> : events.length === 0 ? (
          <p className="rounded-2xl border-2 border-dashed border-ink/15 py-16 text-center text-ink/60">No upcoming events. Add the first one.</p>
        ) : (
          <div className="fade-up overflow-x-auto rounded-3xl bg-white shadow-sm">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-ink/10 text-xs text-ink/50">
                <tr>
                  <th className="p-4 font-medium">Event</th>
                  <th className="p-4 font-medium">When</th>
                  <th className="p-4 font-medium">Price</th>
                  <th className="p-4 font-medium">Seats</th>
                  <th className="p-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {events.map((e) => (
                  <tr key={e.id} className="border-b border-ink/5 transition-colors last:border-0 hover:bg-paper/70">
                    <td className="p-4">
                      <p className="font-bold">{e.name}</p>
                      <p className="mt-0.5 text-xs text-ink/50">
                        <span className={`mr-1 rounded-full px-2 py-0.5 font-bold capitalize ${themeFor(e.category).pill}`}>{themeFor(e.category).icon} {e.category}</span>
                        {e.code} · {e.venue}
                      </p>
                    </td>
                    <td className="p-4">{formatDateTime(e.starts_at)}</td>
                    <td className="p-4">{formatPrice(e.price)}</td>
                    <td className="p-4">{e.seats_available}</td>
                    <td className="p-4">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => setSeatsFor(e)} className={`${btn} border-ink/20 hover:bg-paper`}>Add seats</button>
                        <button onClick={() => setFormFor(e)} className={`${btn} border-stub text-stub hover:bg-stub hover:text-white`}>Edit</button>
                        <button onClick={() => setToDelete(e)} className={`${btn} border-flare text-flare hover:bg-flare hover:text-white`}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {formFor && (
        <EventFormModal event={formFor === "new" ? null : formFor} onClose={() => setFormFor(null)} onSaved={saved} />
      )}
      {toDelete && (
        <ConfirmModal
          title="Delete this event?" danger confirmLabel="Delete event"
          message={`"${toDelete.name}" and all bookings made for it will be permanently deleted.`}
          onConfirm={remove} onClose={() => setToDelete(null)}
        />
      )}
      {seatsFor && (
        <AddSeatsModal event={seatsFor} onClose={() => setSeatsFor(null)}
          onSaved={(u) => setEvents((list) => list.map((e) => (e.id === u.id ? u : e)))} />
      )}
    </>
  );
}
