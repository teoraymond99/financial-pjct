import { useThemeStore } from '../stores/theme'
import { Card, CardHeader, CardContent } from '../components/ui/Card'
import { Switch } from '../components/ui/Switch'

export function Settings() {
  const dark = useThemeStore((s) => s.dark)
  const toggle = useThemeStore((s) => s.toggle)

  return (
    <div className="space-y-8 max-w-2xl">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-slate-100">Settings</h1>
        <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">Profile, security, backup, theme.</p>
      </div>

      <Card>
        <CardHeader>
          <h2 className="text-sm font-medium text-gray-700 dark:text-slate-300">Appearance</h2>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600 dark:text-slate-400">Dark mode</span>
            <Switch checked={dark} onCheckedChange={toggle} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-sm font-medium text-gray-700 dark:text-slate-300">Profile</h2>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-500 dark:text-slate-400">Manage profiles (personal, business, family) — coming soon.</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-sm font-medium text-gray-700 dark:text-slate-300">Backup & restore</h2>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-500 dark:text-slate-400">Create encrypted backup, restore from file — coming soon.</p>
        </CardContent>
      </Card>
    </div>
  )
}
