import { Routes, Route, Navigate } from 'react-router-dom'
import { useThemeStore } from './stores/theme'
import { useAuthStore } from './stores/auth'
import { Layout } from './components/Layout'
import { Overview } from './pages/Overview'
import { Transactions } from './pages/Transactions'
import { Budgets } from './pages/Budgets'
import { Goals } from './pages/Goals'
import { Reports } from './pages/Reports'
import { Coach } from './pages/Coach'
import { Settings } from './pages/Settings'
import { Login } from './pages/Login'
import { Register } from './pages/Register'
import { Loans } from './pages/Loans'
import { Bundles } from './pages/Bundles'

function App() {
  const dark = useThemeStore((s) => s.dark)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)

  console.log('App: isAuthenticated:', isAuthenticated)

  if (dark) document.documentElement.classList.add('dark')
  else document.documentElement.classList.remove('dark')

  return (
    <Routes>
      <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/" />} />
      <Route path="/register" element={!isAuthenticated ? <Register /> : <Navigate to="/" />} />

      {/* Nested routes with Layout as the parent */}
      {/* DIAGNOSTIC: Bypassing auth check temporarily */}
      <Route element={<Layout />}>
        <Route path="/" element={<Overview />} />
        <Route path="/transactions" element={<Transactions />} />
        <Route path="/loans" element={<Loans />} />
        <Route path="/bundles" element={<Bundles />} />
        <Route path="/budgets" element={<Budgets />} />
        <Route path="/goals" element={<Goals />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/coach" element={<Coach />} />
        <Route path="/settings" element={<Settings />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
