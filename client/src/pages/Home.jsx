import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="space-y-10">
      <section className="rounded-2xl bg-gradient-to-br from-indigo-50 to-slate-50 ring-1 ring-slate-200 p-8">
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
          JobTrack — organize your search, breathe easier
        </h1>
        <p className="mt-3 text-slate-600 max-w-2xl">
          Log applications, filter opportunities, track progress, and discover new roles—all in one clean, fast place.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/jobs"
            className="rounded-lg bg-indigo-600 text-white px-4 py-2 hover:bg-indigo-700 transition"
          >
            Add your first job
          </Link>
          <Link
            to="/discover"
            className="rounded-lg bg-slate-900 text-white px-4 py-2 hover:bg-slate-800 transition"
          >
            Discover internships
          </Link>
          <Link
            to="/dashboard"
            className="rounded-lg bg-white ring-1 ring-slate-200 text-slate-900 px-4 py-2 hover:bg-slate-50 transition"
          >
            View dashboard
          </Link>
        </div>
      </section>

      <section className="grid sm:grid-cols-2 gap-4">
        {[
          { title: 'Add roles fast', desc: 'Company, position, dates, notes—no friction.' },
          { title: 'Filter & track', desc: 'Search by text or status and see totals instantly.' },
          { title: 'Discover new roles', desc: 'Pulls fresh listings from a public internships repo.' },
          { title: 'Friendly UX', desc: 'Clean styling, keyboard-friendly inputs, helpful toasts.' },
        ].map((b, i) => (
          <div key={i} className="bg-white rounded-xl ring-1 ring-slate-200 p-4 shadow-sm">
            <p className="font-medium text-slate-900">{b.title}</p>
            <p className="text-slate-600 text-sm mt-1">{b.desc}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
