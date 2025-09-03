// client/src/App.jsx
import { BrowserRouter, Routes, Route, NavLink, Link } from 'react-router-dom';
import Dashboard from './pages/Dashboard.jsx';
import Jobs from './pages/Jobs.jsx';
import { Toaster } from 'react-hot-toast';

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 text-slate-800">
        {/* Header */}
        <header className="sticky top-0 z-40 bg-white/80 backdrop-blur border-b">
          <div className="max-w-4xl mx-auto px-4">
            <nav className="h-14 flex items-center justify-between">
              {/* Brand */}
              <Link
                to="/"
                className="font-semibold tracking-tight text-slate-900 text-lg hover:opacity-90"
              >
                JobTrack
              </Link>

              {/* Nav */}
              <div className="flex items-center gap-2">
                <NavLink
                  to="/"
                  end
                  className={({ isActive }) =>
                    `px-3 py-1.5 rounded-md text-sm transition ${
                      isActive
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`
                  }
                >
                  Dashboard
                </NavLink>

                <NavLink
                  to="/jobs"
                  className={({ isActive }) =>
                    `px-3 py-1.5 rounded-md text-sm transition ${
                      isActive
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-indigo-50'
                    }`
                  }
                >
                  Add
                </NavLink>
              </div>
            </nav>
          </div>
        </header>

        {/* Page content */}
        <main className="max-w-4xl mx-auto p-4">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/jobs" element={<Jobs />} />
          </Routes>
        </main>

        {/* Toasts */}
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 2800,
            style: { borderRadius: '10px', background: '#111827', color: '#fff' },
          }}
        />
      </div>
    </BrowserRouter>
  );
}
