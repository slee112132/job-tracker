import { Routes, Route, NavLink, Link, Navigate } from 'react-router-dom'
import Home from './pages/Home.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Jobs from './pages/Jobs.jsx'
import Discover from './pages/Discover.jsx'
import { Toaster } from 'react-hot-toast'

export default function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 text-slate-800">
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur border-b">
        <div className="max-w-4xl mx-auto px-4">
          <nav className="h-14 flex items-center justify-between">
            <Link to="/" className="font-semibold tracking-tight text-slate-900 text-lg hover:opacity-90">
              JobTrack
            </Link>
            <div className="flex items-center gap-2">
              <NavLink to="/" end className={({isActive}) =>
                `px-3 py-1.5 rounded-md text-sm transition ${isActive ? 'bg-slate-900 text-white':'text-slate-600 hover:text-slate-900 hover:bg-slate-100'}`
              }>Home</NavLink>
              <NavLink to="/dashboard" className={({isActive}) =>
                `px-3 py-1.5 rounded-md text-sm transition ${isActive ? 'bg-slate-900 text-white':'text-slate-600 hover:text-slate-900 hover:bg-slate-100'}`
              }>Dashboard</NavLink>
              <NavLink to="/jobs" className={({isActive}) =>
                `px-3 py-1.5 rounded-md text-sm transition ${isActive ? 'bg-indigo-600 text-white':'text-slate-600 hover:text-slate-900 hover:bg-indigo-50'}`
              }>Add</NavLink>
              <NavLink to="/discover" className={({isActive}) =>
                `px-3 py-1.5 rounded-md text-sm transition ${isActive ? 'bg-indigo-600 text-white':'text-slate-600 hover:text-slate-900 hover:bg-indigo-50'}`
              }>Discover</NavLink>
            </div>
          </nav>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/discover" element={<Discover />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Toaster position="top-center" toastOptions={{ duration: 2800, style: { borderRadius: '10px', background: '#111827', color: '#fff' } }} />
    </div>
  )
}