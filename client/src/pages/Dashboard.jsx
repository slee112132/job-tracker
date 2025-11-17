import { useEffect, useRef, useState } from 'react';
import { api } from '../lib/api';
import AiBox from '../components/AiBox.jsx';

const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];

export default function Dashboard() {
  const [stats, setStats] = useState({});
  const [err, setErr] = useState('');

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

  const statusConfig = {
    Applied: { gradient: 'from-sky-500 to-cyan-500', bg: 'from-sky-50 to-cyan-50', icon: '📝' },
    Interview: { gradient: 'from-amber-500 to-orange-500', bg: 'from-amber-50 to-orange-50', icon: '💼' },
    Offer: { gradient: 'from-emerald-500 to-teal-500', bg: 'from-emerald-50 to-teal-50', icon: '🎉' },
    Rejected: { gradient: 'from-rose-500 to-pink-500', bg: 'from-rose-50 to-pink-50', icon: '📋' },
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Overview / stats */}
      <section className="card p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Overview</h1>
          {err && (
            <span className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-1.5 font-medium">
              {err}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {STATUSES.map((s, i) => {
            const config = statusConfig[s];
            return (
              <div 
                key={s} 
                className={`rounded-xl p-4 bg-gradient-to-br ${config.bg} ring-1 ring-slate-200/50 hover:shadow-md transition-all duration-300 animate-scale-in`}
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-lg">{config.icon}</span>
                  <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${config.gradient}`} />
                </div>
                <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1">{s}</p>
                <p className={`text-3xl font-bold bg-gradient-to-r ${config.gradient} bg-clip-text text-transparent`}>
                  {stats[s] ?? 0}
                </p>
              </div>
            );
          })}
          <div className="col-span-2 md:col-span-4 card p-6 bg-gradient-to-br from-primary-50 to-accent-50 border-primary-200/50">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-600 uppercase tracking-wide mb-1">Total Applications</p>
                <p className="text-4xl font-bold text-gradient">{total}</p>
              </div>
              <div className="text-4xl">📊</div>
            </div>
          </div>
        </div>
      </section>

      {/* AI helper */}
      <section className="card p-6">
        <div className="mb-4">
          <h2 className="text-xl font-bold text-slate-900 mb-2 flex items-center gap-2">
            <span className="text-2xl">🤖</span>
            AI Assistant
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Ask for help with resumes, interviews, recruiter outreach, offers, and more.
          </p>
        </div>
        <AiBox />
      </section>
    </div>
  );
}
