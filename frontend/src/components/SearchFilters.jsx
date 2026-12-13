import { CATEGORIES } from "../utils/format";

const field = "w-full rounded-xl border border-ink/15 bg-white px-3 py-2 text-sm placeholder:text-ink/40 focus:border-stub";

export const EMPTY_FILTERS = { name: "", venue: "", category: "", date_from: "", date_to: "", min_price: "", max_price: "" };

export default function SearchFilters({ filters, onChange, onReset }) {
  const set = (key) => (e) => onChange({ ...filters, [key]: e.target.value });
  const active = Object.values(filters).some(Boolean);

  return (
    <form onSubmit={(e) => e.preventDefault()} className="grid gap-3 rounded-2xl bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4" aria-label="Search events">
      <label className="text-xs font-medium text-ink/60">Event name
        <input className={field} placeholder="e.g. Rock night" value={filters.name} onChange={set("name")} />
      </label>
      <label className="text-xs font-medium text-ink/60">Venue
        <input className={field} placeholder="e.g. Hyderabad" value={filters.venue} onChange={set("venue")} />
      </label>
      <label className="text-xs font-medium text-ink/60">Category
        <select className={field} value={filters.category} onChange={set("category")}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c} className="capitalize">{c}</option>)}
        </select>
      </label>
      <div className="grid grid-cols-2 gap-2">
        <label className="text-xs font-medium text-ink/60">Min price (₹)
          <input type="number" min="0" className={field} value={filters.min_price} onChange={set("min_price")} />
        </label>
        <label className="text-xs font-medium text-ink/60">Max price (₹)
          <input type="number" min="0" className={field} value={filters.max_price} onChange={set("max_price")} />
        </label>
      </div>
      <label className="text-xs font-medium text-ink/60">From date
        <input type="date" className={field} value={filters.date_from} onChange={set("date_from")} />
      </label>
      <label className="text-xs font-medium text-ink/60">To date
        <input type="date" className={field} value={filters.date_to} onChange={set("date_to")} />
      </label>
      <div className="flex items-end sm:col-span-2">
        {active && (
          <button type="button" onClick={onReset} className="rounded-full border border-ink/20 px-4 py-2 text-sm font-medium hover:bg-paper">
            Clear filters
          </button>
        )}
      </div>
    </form>
  );
}
