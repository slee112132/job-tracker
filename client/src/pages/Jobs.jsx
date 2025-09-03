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
  const tone = {
    Applied:   'bg-sky-50 text-sky-700 ring-sky-200',
    Interview: 'bg-amber-50 text-amber-700 ring-amber-200',
    Offer:     'bg-emerald-50 text-emerald-700 ring-emerald-200',
    Rejected:  'bg-rose-50 text-rose-700 ring-rose-200',
  }[status] || 'bg-slate-50 text-slate-700 ring-slate-200';
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ring-1 ${tone}`}>
      {status}
    </span>
  );
}

function Field({ label, children, hint }) {
  return (
    <label className="grid gap-1">
      <span className="text-xs font-medium text-slate-700">{label}</span>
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
    <form onSubmit={submit} className="grid gap-3 bg-white p-4 rounded-2xl ring-1 ring-slate-200 shadow-sm">
      <div className="flex items-start justify-between">
        <h2 className="text-base font-semibold">Add / Edit Job</h2>
        {editing?._id && <span className="text-xs text-slate-500">Editing: {editing.company}</span>}
      </div>

      {err && (
        <p className="text-red-700 bg-red-50 border border-red-200 rounded p-2 text-sm">{err}</p>
      )}

      <div className="grid md:grid-cols-2 gap-3">
        <Field label="Company">
          <input
            className="rounded-md border-slate-300 focus:border-slate-400 focus:ring-slate-400"
            placeholder="e.g., Acme Corp"
            value={f.company}
            onChange={(e) => setF({ ...f, company: e.target.value })}
          />
        </Field>

        <Field label="Position">
          <input
            className="rounded-md border-slate-300 focus:border-slate-400 focus:ring-slate-400"
            placeholder="e.g., Software Engineer"
            value={f.position}
            onChange={(e) => setF({ ...f, position: e.target.value })}
          />
        </Field>

        <Field label="Status">
          <select
            className="rounded-md border-slate-300 focus:border-slate-400 focus:ring-slate-400"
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
            className="rounded-md border-slate-300 focus:border-slate-400 focus:ring-slate-400"
            value={f.interviewAt}
            onChange={(e) => setF({ ...f, interviewAt: e.target.value })}
          />
        </Field>

        <Field label="Applied (optional)">
          <input
            type="datetime-local"
            className="rounded-md border-slate-300 focus:border-slate-400 focus:ring-slate-400"
            value={f.appliedAt}
            onChange={(e) => setF({ ...f, appliedAt: e.target.value })}
          />
        </Field>

        <Field label="Notes">
          <textarea
            className="rounded-md border-slate-300 focus:border-slate-400 focus:ring-slate-400"
            placeholder="Context, contacts, next steps…"
            value={f.notes}
            onChange={(e) => setF({ ...f, notes: e.target.value })}
            rows={3}
          />
        </Field>
      </div>

      <div className="flex gap-2 justify-end">
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 text-white px-4 py-2 hover:bg-indigo-700 active:scale-[.98] transition"
        >
          {editing?._id ? 'Update' : 'Add job'}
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
    <div className="space-y-6">
      {/* Filters */}
      <section className="bg-white p-4 rounded-2xl ring-1 ring-slate-200 shadow-sm">
        <h2 className="text-base font-semibold mb-3">Your Jobs</h2>
        <div className="flex flex-col md:flex-row gap-3">
          <input
            className="flex-1 rounded-md border-slate-300 focus:border-slate-400 focus:ring-slate-400"
            placeholder="Search company, position, notes…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <select
            className="rounded-md border-slate-300 focus:border-slate-400 focus:ring-slate-400"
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
            className="rounded-lg bg-slate-900 text-white px-4 py-2 hover:bg-slate-800 active:scale-[.98] transition"
          >
            Filter
          </button>
        </div>
        {loadErr && <p className="text-red-700 bg-red-50 border border-red-200 rounded mt-3 p-2 text-sm">{loadErr}</p>}
      </section>

      {/* Form */}
      <JobForm onSaved={load} editing={editing} />

      {/* List */}
      <ul className="grid gap-3">
        {jobs.length === 0 ? (
          <li className="bg-white p-6 rounded-2xl ring-1 ring-slate-200 shadow-sm text-center text-slate-600">
            <div className="text-3xl mb-2">🗂️</div>
            <p>No jobs yet. Add your first application above.</p>
          </li>
        ) : (
          jobs.map((j) => (
            <li
              key={j._id}
              className="bg-white p-4 rounded-2xl ring-1 ring-slate-200 shadow-sm hover:shadow-md transition"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="font-semibold text-slate-900">
                    {j.company} — {j.position}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
                    <StatusPill status={j.status} />
                    <span>Applied: {j.appliedAt ? new Date(j.appliedAt).toLocaleDateString() : '—'}</span>
                    {j.interviewAt && <span>• Interview: {new Date(j.interviewAt).toLocaleString()}</span>}
                  </div>
                  {j.notes && <p className="text-sm text-slate-600/90 mt-1">{j.notes}</p>}
                </div>

                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => setEditing(j)}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 transition"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => del(j._id)}
                    className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white transition"
                  >
                    Delete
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
