// client/src/pages/Discover.jsx
import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import toast from 'react-hot-toast';

export default function Discover() {
  const [days, setDays] = useState(1);
  const [limit, setLimit] = useState(40);

  // what was last applied (for “dirty” state + button label)
  const [appliedDays, setAppliedDays] = useState(1);
  const [appliedLimit, setAppliedLimit] = useState(40);

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [meta, setMeta] = useState({ count: 0, days: 1 });
  const [lastUpdated, setLastUpdated] = useState(null);

  const dirty = days !== appliedDays || limit !== appliedLimit;

  async function load(d = days, l = limit) {
    setLoading(true);
    try {
      const { data } = await api.get('/discover/simplify', {
        params: { days: d, limit: l },
      });
      setItems(data.items || []);
      setMeta({ count: data.count ?? (data.items?.length || 0), days: d });
      setAppliedDays(d);
      setAppliedLimit(l);
      setLastUpdated(new Date());
    } catch (e) {
      toast.error(e?.response?.data?.error || 'Failed to fetch');
    } finally {
      setLoading(false);
    }
  }

  // Initial load only (no auto-refresh on dropdown change)
  useEffect(() => {
    load(1, 40);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-4">
      <section className="bg-white p-4 rounded-2xl ring-1 ring-slate-200 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-lg font-semibold">Newest from Simplify Repo</h1>

          <div className="ml-auto flex items-center gap-2">
            <label className="text-sm text-slate-600">Max age (days)</label>
            <select
              className="rounded-md border-slate-300"
              value={days}
              onChange={(e) => setDays(parseInt(e.target.value, 10))}
            >
              {[1, 2, 3, 7, 14].map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>

            <label className="text-sm text-slate-600">Limit</label>
            <select
              className="rounded-md border-slate-300"
              value={limit}
              onChange={(e) => setLimit(parseInt(e.target.value, 10))}
            >
              {[20, 40, 80, 120, 200].map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>

            <button
              onClick={() => load()}
              className={`rounded-lg px-3 py-2 transition text-white ${
                dirty
                  ? 'bg-indigo-600 hover:bg-indigo-700'
                  : 'bg-slate-900 hover:bg-slate-800'
              } active:scale-[.98]`}
              disabled={loading}
              title={dirty ? 'Apply filters' : 'Refresh with current filters'}
            >
              {loading ? 'Refreshing…' : dirty ? 'Apply' : 'Refresh'}
            </button>
          </div>

          <p className="w-full text-sm text-slate-500 mt-1">
            Showing <span className="font-medium text-slate-900">{meta.count}</span> items,
            age ≤ <span className="font-medium text-slate-900">{appliedDays}d</span>.
            {lastUpdated && (
              <> Updated {lastUpdated.toLocaleTimeString()}.</>
            )}
            {dirty && (
              <span className="ml-2 text-indigo-700">Filters changed — click Apply.</span>
            )}
          </p>
        </div>
      </section>

      <ul className="grid gap-3">
        {items.length === 0 ? (
          <li className="bg-white p-6 rounded-2xl ring-1 ring-slate-200 shadow-sm text-center text-slate-600">
            No recent items (try increasing days or limit, then click Apply).
          </li>
        ) : (
          items.map((it, i) => (
            <li
              key={`${it.company}-${it.role}-${i}`}
              className="bg-white p-4 rounded-2xl ring-1 ring-slate-200 shadow-sm hover:shadow-md transition"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="font-semibold text-slate-900">{it.company}</p>
                  <p className="text-sm text-slate-700">{it.text}</p>
                  <p className="text-xs text-slate-500">Age: {it.ageDays}d</p>
                </div>
                {it.url && (
                  <a
                    href={it.url}
                    target="_blank"
                    rel="noreferrer"
                    className="shrink-0 rounded-lg bg-indigo-600 text-white px-3 py-1.5 hover:bg-indigo-700"
                  >
                    View
                  </a>
                )}
              </div>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
