import { useEffect, useRef, useState } from 'react';
import { api } from '../lib/api';
import AiBox from '../components/AiBox.jsx';

const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];

export default function Dashboard() {
  const [stats, setStats] = useState({});
  const [err, setErr] = useState('');

  // Guard to avoid double-fetch in React StrictMode during dev
  const didInit = useRef(false);
  useEffect(() => {
    if (didInit.current) return;
    didInit.current = true;

    (async () => {
      try {
        const { data } = await api.get('/jobs/_stats/summary');
        setStats(data || {});
        setErr('');
      } catch (e) {
        setErr(e?.response?.data?.error || e.message || 'Failed to load stats');
      }
    })();
  }, []);

  const total = STATUSES.reduce((sum, k) => sum + (stats[k] || 0), 0);

  return (
    <div className="space-y-6">
      {/* Overview / stats */}
      <section className="bg-white p-4 rounded-2xl ring-1 ring-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-lg font-semibold text-slate-900">Overview</h1>
          {err && (
            <span className="text-xs text-red-700 bg-red-50 border border-red-200 rounded px-2 py-1">
              {err}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {STATUSES.map((s) => (
            <div key={s} className="rounded-xl ring-1 ring-slate-200 p-3 bg-slate-50">
              <p className="text-xs font-medium text-slate-600">{s}</p>
              <p className="text-2xl font-semibold text-slate-900">{stats[s] ?? 0}</p>
            </div>
          ))}
          <div className="col-span-2 md:col-span-4 rounded-xl ring-1 ring-slate-200 p-3 bg-white">
            <p className="text-xs font-medium text-slate-600">Total</p>
            <p className="text-2xl font-semibold text-slate-900">{total}</p>
          </div>
        </div>
      </section>

      {/* AI helper */}
      <section className="bg-white p-4 rounded-2xl ring-1 ring-slate-200 shadow-sm">
        <h2 className="text-base font-semibold text-slate-900 mb-3">Ask AI</h2>
        <p className="text-sm text-slate-600 mb-3">
          Ask for help with resumes, interviews, recruiter outreach, offers, and more.
        </p>
        <AiBox />
      </section>
    </div>
  );
}
