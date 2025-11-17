// client/src/pages/Discover.jsx
import { useEffect, useState, useMemo } from 'react';
import { api } from '../lib/api';
import toast from 'react-hot-toast';

export default function Discover() {
  const [days, setDays] = useState(1);
  const [limit, setLimit] = useState(40);
  const [sortOrder, setSortOrder] = useState('newest'); // 'newest' or 'oldest'

  // what was last applied (for "dirty" state + button label)
  const [appliedDays, setAppliedDays] = useState(1);
  const [appliedLimit, setAppliedLimit] = useState(40);

  const [rawItems, setRawItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [meta, setMeta] = useState({ count: 0, days: 1 });
  const [lastUpdated, setLastUpdated] = useState(null);

  const dirty = days !== appliedDays || limit !== appliedLimit;

  // Sort items based on sortOrder
  const items = useMemo(() => {
    if (rawItems.length === 0) return [];
    
    const sorted = [...rawItems].sort((a, b) => {
      const ageA = a.ageDays || 0;
      const ageB = b.ageDays || 0;
      
      if (sortOrder === 'oldest') {
        // Oldest first: higher ageDays comes first
        return ageB - ageA;
      } else {
        // Newest first: lower ageDays comes first
        return ageA - ageB;
      }
    });
    
    return sorted;
  }, [rawItems, sortOrder]);

  async function load(d = days, l = limit) {
    setLoading(true);
    try {
      const { data } = await api.get('/discover/simplify', {
        params: { days: d, limit: l },
      });
      
      setRawItems(data.items || []);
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
    <div className="space-y-6 animate-fade-in">
      <section className="card p-6">
        <div className="flex flex-wrap items-center gap-4 mb-4">
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <span>✨</span>
            Discover Opportunities
          </h1>

          <div className="ml-auto flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <label className="text-sm font-semibold text-slate-700 whitespace-nowrap">📊 Sort</label>
              <select
                className="w-36 font-medium"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
              >
                <option value="newest">🆕 Newest First</option>
                <option value="oldest">⏰ Oldest First</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <label className="text-sm font-semibold text-slate-700 whitespace-nowrap">📅 Max age (days)</label>
              <select
                className="w-20 font-medium"
                value={days}
                onChange={(e) => setDays(parseInt(e.target.value, 10))}
              >
                {[1, 2, 3, 7, 14].map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <label className="text-sm font-semibold text-slate-700 whitespace-nowrap">🔢 Limit</label>
              <select
                className="w-24 font-medium"
                value={limit}
                onChange={(e) => setLimit(parseInt(e.target.value, 10))}
              >
                {[20, 40, 80, 120, 200].map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </div>

            <button
              onClick={() => load()}
              className={`btn-primary ${dirty ? '' : 'opacity-90'}`}
              disabled={loading}
              title={dirty ? 'Apply filters' : 'Refresh with current filters'}
            >
              {loading ? '⏳ Refreshing…' : dirty ? '✨ Apply' : '🔄 Refresh'}
            </button>
          </div>
        </div>

        <div className="p-4 bg-gradient-to-r from-primary-50 to-accent-50 rounded-xl border border-primary-200/50">
          <p className="text-sm text-slate-700">
            Showing <span className="font-bold text-slate-900">{meta.count}</span> items
            {appliedDays > 0 && (
              <> with age ≤ <span className="font-bold text-slate-900">{appliedDays}d</span></>
            )}
            {lastUpdated && (
              <> • Last updated: <span className="font-medium">{lastUpdated.toLocaleTimeString()}</span></>
            )}
            {dirty && (
              <span className="ml-2 inline-flex items-center gap-1 text-primary-700 font-semibold">
                ⚠️ Filters changed — click Apply
              </span>
            )}
          </p>
        </div>
      </section>

      <ul className="grid gap-4">
        {items.length === 0 ? (
          <li className="card p-12 text-center">
            <div className="text-5xl mb-4">🔍</div>
            <p className="text-lg text-slate-600 font-medium mb-2">No recent items found</p>
            <p className="text-sm text-slate-500">Try increasing the days or limit, then click Apply.</p>
          </li>
        ) : (
          items.map((it, i) => (
            <li
              key={`${it.company}-${it.role}-${i}`}
              className="card p-5 hover:scale-[1.01] transition-all duration-300 animate-slide-up"
              style={{ animationDelay: `${i * 30}ms` }}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 space-y-2">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-accent-500 to-primary-500 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                      {it.company?.charAt(0)?.toUpperCase() || '?'}
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-lg text-slate-900">{it.company}</p>
                      {it.role && (
                        <p className="text-sm text-slate-600 font-medium mt-0.5">{it.role}</p>
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 rounded-lg p-3">
                    {it.text}
                  </p>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded-lg font-medium">
                      📅 {it.ageDays}d old
                    </span>
                  </div>
                </div>
                {it.url && (
                  <a
                    href={it.url}
                    target="_blank"
                    rel="noreferrer"
                    className="shrink-0 btn-primary"
                  >
                    View →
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
