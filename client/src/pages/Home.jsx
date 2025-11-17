import { Link } from 'react-router-dom';

export default function Home() {
  const features = [
    { 
      title: 'Add roles fast', 
      desc: 'Company, position, dates, notes—no friction.',
      icon: '⚡',
      gradient: 'from-blue-500 to-cyan-500'
    },
    { 
      title: 'Filter & track', 
      desc: 'Search by text or status and see totals instantly.',
      icon: '🔍',
      gradient: 'from-purple-500 to-pink-500'
    },
    { 
      title: 'Discover new roles', 
      desc: 'Pulls fresh listings from a public internships repo.',
      icon: '✨',
      gradient: 'from-indigo-500 to-purple-500'
    },
    { 
      title: 'Friendly UX', 
      desc: 'Clean styling, keyboard-friendly inputs, helpful toasts.',
      icon: '🎨',
      gradient: 'from-emerald-500 to-teal-500'
    },
  ];

  return (
    <div className="space-y-12 animate-fade-in">
      <section className="card p-8 sm:p-10 lg:p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-500/5 via-accent-500/5 to-transparent pointer-events-none" />
        <div className="relative">
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-4">
            <span className="text-gradient">JobTrack</span> — organize your search, breathe easier
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl leading-relaxed">
            Log applications, filter opportunities, track progress, and discover new roles—all in one clean, fast place.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/jobs"
              className="btn-primary"
            >
              <span>+</span>
              Add your first job
            </Link>
            <Link
              to="/discover"
              className="btn-secondary"
            >
              🔍 Discover internships
            </Link>
            <Link
              to="/dashboard"
              className="btn-ghost"
            >
              View dashboard →
            </Link>
          </div>
        </div>
      </section>

      <section className="grid sm:grid-cols-2 gap-4 lg:gap-6">
        {features.map((feature, i) => (
          <div 
            key={i} 
            className="card p-6 group hover:scale-[1.02] transition-transform duration-300 animate-slide-up"
            style={{ animationDelay: `${i * 100}ms` }}
          >
            <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br ${feature.gradient} text-white text-2xl mb-4 shadow-lg`}>
              {feature.icon}
            </div>
            <p className="font-semibold text-slate-900 text-lg mb-2">{feature.title}</p>
            <p className="text-slate-600 text-sm leading-relaxed">{feature.desc}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
