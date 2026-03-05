import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom'
import { useThemeStore } from '../stores/theme'
import { useAuthStore } from '../stores/auth'

const nav = [
  { path: '/', label: 'Overview' },
  { path: '/transactions', label: 'Transactions' },
  { path: '/loans', label: 'Loans' },
  { path: '/budgets', label: 'Budgets' },
  { path: '/goals', label: 'Goals' },
  { path: '/bundles', label: 'Bundles' },
  { path: '/reports', label: 'Reports' },
  { path: '/coach', label: 'AI Coach' },
] as const

export function Layout() {
  const location = useLocation()
  const navigate = useNavigate()
  const toggleTheme = useThemeStore((s) => s.toggle)
  const dark = useThemeStore((s) => s.dark)
  const { user, logout } = useAuthStore()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-slate-900 overflow-hidden">
      <aside className="w-56 flex flex-col border-r border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800">
        <div className="p-4 border-b border-gray-200 dark:border-slate-700">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-black text-sm">
              S
            </div>
            <span className="font-semibold text-gray-900 dark:text-slate-100 uppercase tracking-tight">Survival Hub</span>
          </Link>
        </div>
        <nav className="flex-1 p-3 space-y-0.5">
          {nav.map(({ path, label }) => {
            const isActive = path === '/' ? location.pathname === '/' : location.pathname.startsWith(path)
            return (
              <Link
                key={path}
                to={path}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${isActive
                  ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400'
                  : 'text-gray-600 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-700 hover:text-gray-900 dark:hover:text-slate-100'
                  }`}
              >
                {label}
              </Link>
            )
          })}
        </nav>
        <div className="p-3 border-t border-gray-200 dark:border-slate-700">
          <Link
            to="/settings"
            className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${location.pathname === '/settings'
              ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400'
              : 'text-gray-600 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-700'
              }`}
          >
            Settings
          </Link>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 flex items-center justify-between px-6 border-b border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800">
          <div className="text-sm text-gray-500 dark:text-slate-400">
            Signed in as: <span className="font-semibold text-slate-700 dark:text-slate-200">{user?.name}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-600 dark:text-slate-400"
              title={dark ? 'Light mode' : 'Dark mode'}
            >
              {dark ? '☀️' : '🌙'}
            </button>
            <button
              onClick={handleLogout}
              className="ml-2 text-sm text-red-600 hover:text-red-700 font-medium px-3 py-1 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            >
              Logout
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-6 bg-white dark:bg-slate-900">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
