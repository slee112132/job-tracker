import { Routes, Route, NavLink, Link, Navigate } from 'react-router-dom'
import Home from './pages/Home.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Jobs from './pages/Jobs.jsx'
import Discover from './pages/Discover.jsx'
import { Toaster } from 'react-hot-toast'

export default function App() {
  return (
    <div className="min-h-screen text-slate-900">
      <header className="sticky top-0 z-40 glass border-b border-slate-200/50 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="h-16 flex items-center justify-between">
            <Link 
              to="/" 
              className="font-bold tracking-tight text-xl text-gradient hover:opacity-90 transition-opacity"
            >
              JobTrack
            </Link>
            <div className="flex items-center gap-1">
              <NavLink 
                to="/" 
                end 
                className={({isActive}) =>
                  `px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive 
                      ? 'bg-gradient-to-r from-primary-600 to-primary-700 text-white shadow-md shadow-primary-500/25' 
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/50'
                  }`
                }
              >
                Home
              </NavLink>
              <NavLink 
                to="/dashboard" 
                className={({isActive}) =>
                  `px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive 
                      ? 'bg-gradient-to-r from-primary-600 to-primary-700 text-white shadow-md shadow-primary-500/25' 
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/50'
                  }`
                }
              >
                Dashboard
              </NavLink>
              <NavLink 
                to="/jobs" 
                className={({isActive}) =>
                  `px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive 
                      ? 'bg-gradient-to-r from-accent-600 to-accent-700 text-white shadow-md shadow-accent-500/25' 
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/50'
                  }`
                }
              >
                Add Job
              </NavLink>
              <NavLink 
                to="/discover" 
                className={({isActive}) =>
                  `px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive 
                      ? 'bg-gradient-to-r from-accent-600 to-accent-700 text-white shadow-md shadow-accent-500/25' 
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/50'
                  }`
                }
              >
                Discover
              </NavLink>
            </div>
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/discover" element={<Discover />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Toaster 
        position="top-center" 
        toastOptions={{ 
          duration: 2800, 
          style: { 
            borderRadius: '12px', 
            background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)', 
            color: '#fff',
            padding: '16px',
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.2)',
          },
          success: {
            iconTheme: {
              primary: '#10b981',
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }} 
      />
    </div>
  )
}