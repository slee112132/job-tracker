import { useEffect, useRef, useState } from 'react';
import { api } from '../lib/api';
import toast from 'react-hot-toast';

const EMPTY = {
  company: '',
  position: '',
  status: 'Applied',
  appliedAt: '',
  interviewAt: '',
  notes: '',
};

function toLocalDatetimeInput(v) {
  if (!v) return '';
  const d = new Date(v);
  if (isNaN(d)) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function StatusPill({ status }) {
  const config = {
    Applied:   { bg: 'bg-sky-50', text: 'text-sky-700', ring: 'ring-sky-200', gradient: 'from-sky-500 to-cyan-500' },
    Interview: { bg: 'bg-amber-50', text: 'text-amber-700', ring: 'ring-amber-200', gradient: 'from-amber-500 to-orange-500' },
    Offer:     { bg: 'bg-emerald-50', text: 'text-emerald-700', ring: 'ring-emerald-200', gradient: 'from-emerald-500 to-teal-500' },
    Rejected:  { bg: 'bg-rose-50', text: 'text-rose-700', ring: 'ring-rose-200', gradient: 'from-rose-500 to-pink-500' },
  }[status] || { bg: 'bg-slate-50', text: 'text-slate-700', ring: 'ring-slate-200', gradient: 'from-slate-500 to-slate-600' };
  return (
    <span className={`status-badge ${config.bg} ${config.text} ${config.ring}`}>
      <span className={`w-1.5 h-1.5 rounded-full bg-gradient-to-r ${config.gradient}`} />
      {status}
    </span>
  );
}

function Field({ label, children, hint }) {
  return (
    <label className="grid gap-2">
      <span className="text-sm font-semibold text-slate-700">{label}</span>
      {children}
      {hint && <span className="text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

function JobForm({ onSaved, editing }) {
  const [f, setF] = useState(EMPTY);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (editing) {
      setF({
        company: editing.company || '',
        position: editing.position || '',
        status: editing.status || 'Applied',
        appliedAt: toLocalDatetimeInput(editing.appliedAt),
        interviewAt: toLocalDatetimeInput(editing.interviewAt),
        notes: editing.notes || '',
      });
    } else {
      setF(EMPTY);
    }
    setErr('');
  }, [editing]);

  async function submit(e) {
    e.preventDefault();
    setErr('');

    const body = { ...f };
    if (!body.appliedAt) delete body.appliedAt;
    if (!body.interviewAt) delete body.interviewAt;

    try {
      if (editing?._id) {
        await api.patch(`/jobs/${editing._id}`, body);
        toast.success('Job updated', { position: 'top-center' });
      } else {
        await api.post('/jobs', body);
        toast.success('Job added', { position: 'top-center' });
      }
      setF(EMPTY);
      onSaved();
    } catch (err) {
      const msg =
        err?.response?.data?.error ||
        (err?.response?.status === 400 ? 'Invalid input' : '') ||
        (err?.code === 'ECONNABORTED' ? 'Request timed out' : 'Network error');
      toast.error(msg, { position: 'top-center' });
      setErr(msg);
    }
  }

  return (
    <form onSubmit={submit} className="card p-6 animate-scale-in">
      <div className="flex items-start justify-between mb-6">
        <h2 className="text-xl font-bold text-slate-900">
          {editing?._id ? '✏️ Edit Job' : '➕ Add New Job'}
        </h2>
        {editing?._id && (
          <span className="text-xs font-medium text-slate-500 bg-slate-100 px-3 py-1.5 rounded-lg">
            Editing: {editing.company}
          </span>
        )}
      </div>

      {err && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl">
          <p className="text-red-700 text-sm font-medium">{err}</p>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        <Field label="Company">
          <input
            placeholder="e.g., Acme Corp"
            value={f.company}
            onChange={(e) => setF({ ...f, company: e.target.value })}
          />
        </Field>

        <Field label="Position">
          <input
            placeholder="e.g., Software Engineer"
            value={f.position}
            onChange={(e) => setF({ ...f, position: e.target.value })}
          />
        </Field>

        <Field label="Status">
          <select
            value={f.status}
            onChange={(e) => setF({ ...f, status: e.target.value })}
          >
            {['Applied', 'Interview', 'Offer', 'Rejected'].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Field>

        <Field label="Interview (optional)" hint="When is/was the interview?">
          <input
            type="datetime-local"
            value={f.interviewAt}
            onChange={(e) => setF({ ...f, interviewAt: e.target.value })}
          />
        </Field>

        <Field label="Applied (optional)">
          <input
            type="datetime-local"
            value={f.appliedAt}
            onChange={(e) => setF({ ...f, appliedAt: e.target.value })}
          />
        </Field>

        <Field label="Notes">
          <textarea
            className="resize-none"
            placeholder="Context, contacts, next steps…"
            value={f.notes}
            onChange={(e) => setF({ ...f, notes: e.target.value })}
            rows={3}
          />
        </Field>
      </div>

      <div className="flex gap-3 justify-end mt-6">
        <button
          type="submit"
          className="btn-primary"
        >
          {editing?._id ? '💾 Update Job' : '✨ Add Job'}
        </button>
      </div>
    </form>
  );
}

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [editing, setEditing] = useState(null);
  const [loadErr, setLoadErr] = useState('');

  async function load() {
    setLoadErr('');
    try {
      const { data } = await api.get('/jobs', { params: { q, status } });
      setJobs(data);
      setEditing(null);
    } catch (err) {
      const msg =
        err?.response?.data?.error ||
        (err?.response?.status === 400 ? 'Invalid input' : '') ||
        'Server error';
      toast.error(msg, { position: 'top-center' });
      setLoadErr(msg);
    }
  }

  // StrictMode-safe guard to avoid double load toasts (purely visual; not required)
  const didInit = useRef(false);
  useEffect(() => {
    if (didInit.current) return;
    didInit.current = true;
    load();
  }, []);

  async function del(id) {
    try {
      await api.delete(`/jobs/${id}`);
      await load();
      toast.success('Job deleted', { position: 'top-center' });
    } catch (e) {
      toast.error(e?.response?.data?.error || 'Could not delete', { position: 'top-center' });
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Filters */}
      <section className="card p-6">
        <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
          <span>📋</span>
          Your Jobs
        </h2>
        <div className="flex flex-col md:flex-row gap-3">
          <input
            type="search"
            className="flex-1"
            placeholder="🔍 Search company, position, notes…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <select
            className="md:w-48"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">All statuses</option>
            {['Applied', 'Interview', 'Offer', 'Rejected'].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <button
            onClick={load}
            className="btn-secondary whitespace-nowrap"
          >
            🔍 Filter
          </button>
        </div>
        {loadErr && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl">
            <p className="text-red-700 text-sm font-medium">{loadErr}</p>
          </div>
        )}
      </section>

      {/* Form */}
      <JobForm onSaved={load} editing={editing} />

      {/* List */}
      <ul className="grid gap-4">
        {jobs.length === 0 ? (
          <li className="card p-12 text-center">
            <div className="text-5xl mb-4">🗂️</div>
            <p className="text-lg text-slate-600 font-medium">No jobs yet.</p>
            <p className="text-sm text-slate-500 mt-1">Add your first application above to get started!</p>
          </li>
        ) : (
          jobs.map((j, i) => (
            <li
              key={j._id}
              className="card p-5 hover:scale-[1.01] transition-all duration-300 animate-slide-up"
              style={{ animationDelay: `${i * 50}ms` }}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 space-y-2">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                      {j.company.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-lg text-slate-900">
                        {j.company}
                      </p>
                      <p className="text-slate-600 font-medium">{j.position}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <StatusPill status={j.status} />
                    {j.appliedAt && (
                      <span className="text-slate-500">
                        📅 Applied: {new Date(j.appliedAt).toLocaleDateString()}
                      </span>
                    )}
                    {j.interviewAt && (
                      <span className="text-slate-500">
                        🗓️ Interview: {new Date(j.interviewAt).toLocaleString()}
                      </span>
                    )}
                  </div>
                  {j.notes && (
                    <p className="text-sm text-slate-600 bg-slate-50 rounded-lg p-3 mt-2 leading-relaxed">
                      {j.notes}
                    </p>
                  )}
                </div>

                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => setEditing(j)}
                    className="btn-ghost"
                  >
                    ✏️ Edit
                  </button>
                  <button
                    onClick={() => del(j._id)}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-rose-600 to-rose-700 text-white font-medium shadow-md shadow-rose-500/25 hover:from-rose-700 hover:to-rose-800 hover:shadow-lg transition-all duration-200 active:scale-[0.98]"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
