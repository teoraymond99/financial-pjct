import { useState, useEffect } from 'react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { FancyButton } from '../components/ui/FancyButton'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../components/ui/Dialog'
import { Input } from '../components/ui/Input'
import { useAuthStore } from '../stores/auth'
import { Zap, AlertCircle, ShieldAlert, Terminal, Wifi } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts'

export function Overview() {
  const user = useAuthStore(s => s.user)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [accountName, setAccountName] = useState('')
  const [stats, setStats] = useState({
    balance: 0,
    income: 0,
    expenses: 0,
    txCount: 0,
    loansTaken: 0,
    loansGiven: 0,
    balanceRunway: 0,
    universalRunway: 0,
    bundleRunway: 0,
    totalMobileMoneyFees: 0,
    historicalData: [] as any[],
    feeTrend: [] as any[],
    bundleStatus: [] as any[],
    upcoming: [] as any[],
    smartBudget: null as any,
    role: 'student'
  })

  useEffect(() => {
    loadStats()
  }, [user])

  async function loadStats() {
    if (window.electronAPI && user) {
      try {
        const data = await window.electronAPI.getStats(user.id)
        setStats(prev => ({ ...prev, ...data }))
      } catch (e) {
        console.error(e)
      }
    }
  }

  async function handleAddAccount() {
    if (!accountName || !window.electronAPI || !user) return

    try {
      const result = await window.electronAPI.addAccount({ userId: user.id, name: accountName })
      if (result.success) {
        setIsDialogOpen(false)
        setAccountName('')
        loadStats()
      } else {
        alert('Failed to create account: ' + result.error)
      }
    } catch (e) {
      alert('Error: ' + String(e))
    }
  }

  const kpiData = [
    { label: 'Total balance', value: stats.balance, format: 'currency' },
    { label: 'Loans Taken', value: stats.loansTaken, format: 'currency', color: 'text-red-600' },
    { label: 'Loans Given', value: stats.loansGiven, format: 'currency', color: 'text-green-600' },
    { label: 'Transactions', value: stats.txCount, format: 'number' },
  ]


  return (
    <div className="space-y-6 text-slate-900 dark:text-slate-100">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight uppercase">Resources Firewall</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
            Tanzania {(stats.role || 'student').charAt(0).toUpperCase() + (stats.role || 'student').slice(1)} Node • Status: <span className={(stats.balanceRunway || 0) < 3 ? 'text-red-500' : 'text-emerald-500'}>{(stats.balanceRunway || 0) < 3 ? 'CRITICAL_RISK' : 'NOMINAL_OPERATION'}</span>
          </p>
        </div>
        <div className="flex gap-2 items-center">
          <div className="flex gap-1 overflow-hidden rounded-lg border border-blue-500/30">
            {['student', 'freelancer', 'vendor'].map(role => (
              <button
                key={role}
                onClick={async () => {
                  if (window.electronAPI && user) {
                    const res = await window.electronAPI.seedSurvival({ userId: user.id, role })
                    if (res.success) {
                      alert(`${role.charAt(0).toUpperCase() + role.slice(1)} Demo Seeded!`)
                      window.location.reload()
                    }
                  }
                }}
                className="px-2 py-1 text-[10px] font-bold uppercase transition-colors hover:bg-blue-500 hover:text-white text-blue-500 dark:hover:bg-blue-600"
              >
                {role}
              </button>
            ))}
          </div>
          <FancyButton onClick={() => setIsDialogOpen(true)} className="scale-90">Add Account</FancyButton>
        </div>
      </div>

      {/* SURVIVAL RUNWAY SECTION - RUTHLESS DESIGN */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className={`p-6 border-l-4 shadow-xl ${stats.balanceRunway < 3 ? 'border-red-600 bg-red-50 dark:bg-red-900/10' : stats.balanceRunway < 7 ? 'border-amber-500' : 'border-emerald-500'}`}>
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-2xl ${stats.balanceRunway < 3 ? 'bg-red-600 text-white' : stats.balanceRunway < 7 ? 'bg-amber-500 text-white' : 'bg-emerald-600 text-white'}`}>
              <Zap size={24} />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Universal Survival Runway</p>
              <h2 className="text-4xl font-black">
                {stats.universalRunway === Infinity ? '∞' : stats.universalRunway.toFixed(1)} <span className="text-lg font-normal">Days</span>
              </h2>
              {stats.universalRunway > stats.balanceRunway && (
                <p className="text-[9px] text-emerald-500 font-bold uppercase tracking-tight">+{(stats.universalRunway - stats.balanceRunway).toFixed(1)}d from probable income</p>
              )}
            </div>
          </div>
          <div className="mt-4">
            <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-1000 ${stats.balanceRunway < 3 ? 'bg-red-600' : stats.balanceRunway < 7 ? 'bg-amber-500' : 'bg-emerald-600'}`}
                style={{ width: `${Math.min(100, (stats.balanceRunway / 30) * 100)}%` }}
              />
            </div>
          </div>
        </Card>

        {/* DATA PIE CHART CARD */}
        <Card className={`p-6 border-l-4 shadow-xl bg-white dark:bg-slate-900 ${stats.bundleRunway < 1 ? 'border-red-600' : stats.bundleRunway < 3 ? 'border-amber-500' : 'border-indigo-500'}`}>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Data Health</p>
              <h2 className="text-3xl font-black">{(stats.bundleRunway || 0).toFixed(1)} Days</h2>
              <p className="text-[10px] text-slate-500 mt-1 uppercase font-bold">Expires: {stats.upcoming && stats.upcoming[0]?.dueDate ? new Date(stats.upcoming[0].dueDate).toLocaleDateString() : 'N/A'}</p>
            </div>
            <div className="h-20 w-20">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[
                      { name: 'Used', value: stats.bundleStatus[0]?.used || 50 },
                      { name: 'Remaining', value: stats.bundleStatus[0]?.remaining || 50 }
                    ]}
                    cx="50%"
                    cy="50%"
                    innerRadius={25}
                    outerRadius={35}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    <Cell fill="#88888822" />
                    <Cell fill={stats.bundleRunway < 1 ? '#dc2626' : '#6366f1'} />
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Card>

        {/* FEE LEAKAGE BAR CHART CARD */}
        <Card className="p-6 border-l-4 border-slate-400 bg-slate-50 dark:bg-slate-800/20 shadow-xl overflow-hidden">
          <div className="flex justify-between items-start mb-2">
            <div>
              <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Fee Leakage Trend</p>
              <h2 className="text-2xl font-black">TSh {(stats.totalMobileMoneyFees || 0).toLocaleString()}</h2>
            </div>
          </div>
          <div className="h-24 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.feeTrend}>
                <Bar dataKey="fees" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Tooltip
                  cursor={{ fill: 'transparent' }}
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', fontSize: '10px' }}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiData.map((item) => (
          <Card key={item.label} className="p-4 bg-slate-50 dark:bg-slate-800/50">
            <p className="text-xs font-bold text-gray-400 dark:text-slate-500 uppercase tracking-tight">{item.label}</p>
            <p className={`text-xl font-bold mt-1 ${item.color || 'text-slate-900 dark:text-slate-100'}`}>
              {item.format === 'currency'
                ? `TSh ${(item.value || 0).toLocaleString()}`
                : (item.value || 0).toLocaleString()}
            </p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* BALANCE HISTORY CHART */}
        <Card className="p-6 lg:col-span-2 shadow-sm min-h-[350px]">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-lg font-bold">Runway Trend</h3>
              <p className="text-xs text-slate-500">Predicted cash depletion over time</p>
            </div>
            <div className="flex items-center gap-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              <div className="flex items-center gap-1"><span className="w-2 h-2 bg-blue-500 rounded-full" /> Balance History</div>
            </div>
          </div>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.historicalData}>
                <defs>
                  <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#88888822" />
                <XAxis dataKey="date" hide />
                <YAxis hide domain={['dataMin - 1000', 'dataMax + 1000']} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px', color: '#fff' }}
                  itemStyle={{ color: '#60a5fa' }}
                />
                <Area
                  type="monotone"
                  dataKey="balance"
                  stroke="#3b82f6"
                  strokeWidth={4}
                  fillOpacity={1}
                  fill="url(#colorBalance)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* DAILY BURN TRACKER */}
        <Card className={`p-6 shadow-2xl relative overflow-hidden group border-2 ${!stats.smartBudget ? 'bg-slate-900 border-slate-800' :
            stats.smartBudget.status === 'survival_only' ? 'bg-red-950 text-white border-red-600' :
              stats.smartBudget.status === 'limited' ? 'bg-amber-950 text-white border-amber-500' :
                'bg-slate-950 text-white border-slate-800'
          }`}>
          <div className="absolute top-0 right-0 p-4 opacity-5">
            <ShieldAlert size={120} />
          </div>

          <div className="relative z-10">
            <h3 className="font-black text-[10px] uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
              <Terminal size={14} />
              Daily Burn Tracker
            </h3>

            {stats.smartBudget ? (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Max Daily Burn</p>
                    <h2 className={`text-4xl font-black tracking-tight ${stats.smartBudget.status === 'survival_only' ? 'text-red-500' : 'text-white'}`}>
                      {stats.smartBudget.dailySpendingLimit.toLocaleString()} <span className="text-xs font-normal">TZS</span>
                    </h2>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black text-slate-400 uppercase mb-1 text-emerald-400">Target Savings</p>
                    <h2 className="text-4xl font-black tracking-tight text-emerald-400">
                      {stats.smartBudget.dailyGoalSaving.toLocaleString()} <span className="text-xs font-normal">TZS</span>
                    </h2>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                    <p className="text-[8px] font-black text-slate-500 uppercase mb-1">Safety Floor</p>
                    <p className="text-lg font-black text-blue-400">{stats.smartBudget.dailySurvivalFloor.toLocaleString()} <span className="text-[8px]">TZS</span></p>
                  </div>
                  <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                    <p className="text-[8px] font-black text-slate-500 uppercase mb-1">Safe Capacity</p>
                    <p className="text-lg font-black text-white">{stats.smartBudget.safeSavingCapacity.toLocaleString()} <span className="text-[8px]">TZS</span></p>
                  </div>
                </div>

                <div className={`p-3 rounded-xl text-[10px] font-black uppercase tracking-widest text-center shadow-lg ${stats.smartBudget.status === 'stable' ? 'bg-emerald-600' :
                  stats.smartBudget.status === 'survival_only' ? 'bg-red-600 animate-pulse' :
                    'bg-amber-600'
                  }`}>
                  {stats.smartBudget.message}
                </div>
              </div>
            ) : (
              <div className="py-8 text-center">
                <p className="text-[10px] font-black text-slate-500 uppercase">Awaiting Goal Parameters</p>
              </div>
            )}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ACTIONABLE ADVICE SECTION */}
        <Card className="p-6 lg:col-span-2 shadow-sm">
          <h3 className="font-black text-[10px] uppercase tracking-widest text-slate-500 mb-6 flex items-center gap-2">
            <AlertCircle size={14} className="text-blue-500" /> Actionable Context Advice
          </h3>
          <div className="space-y-4">
            {stats.balanceRunway < 3 ? (
              <div className="p-5 bg-red-600 text-white rounded-2xl shadow-xl flex gap-4 items-start">
                <ShieldAlert className="shrink-0" size={24} />
                <div>
                  <h4 className="font-black uppercase text-xs tracking-widest mb-1 text-red-200">Emergency Protocol</h4>
                  <p className="text-sm font-medium">Cash depletion <span className="font-black underline mx-1">imminent ({stats.balanceRunway.toFixed(1)} days)</span>. Stop all luxury data usage. Transition to "Ugali Survival Mode". Check M-Pesa hidden balances.</p>
                </div>
              </div>
            ) : stats.balanceRunway < 7 ? (
              <div className="p-5 bg-amber-500 text-white rounded-2xl shadow-lg flex gap-4 items-start">
                <AlertCircle className="shrink-0" size={24} />
                <div>
                  <h4 className="font-black uppercase text-xs tracking-widest mb-1 text-amber-100">Restriction Alert</h4>
                  <p className="text-sm font-medium">Runway narrowing. Limit transport spending. Use campus Wi-Fi for all internet needs.</p>
                </div>
              </div>
            ) : (
              <div className="p-5 bg-emerald-600 text-white rounded-2xl shadow-lg flex gap-4 items-start">
                <Zap className="shrink-0" size={24} />
                <div>
                  <h4 className="font-black uppercase text-xs tracking-widest mb-1 text-emerald-100">Strategic Position</h4>
                  <p className="text-sm font-medium">Budget is currently sustainable. Recommendation: Lock 15% of current balance (TSh {(stats.balance * 0.15).toLocaleString()}) for upcoming exam period.</p>
                </div>
              </div>
            )}

            {stats.bundleRunway < 2 && (
              <div className="p-5 bg-indigo-600 text-white rounded-2xl shadow-lg flex gap-4 items-start">
                <Wifi className="shrink-0" size={24} />
                <div>
                  <h4 className="font-black uppercase text-xs tracking-widest mb-1 text-indigo-200">Data Blackout Prevention</h4>
                  <p className="text-sm font-medium">Data will exhaust in {stats.bundleRunway.toFixed(1)} days. Avoid YouTube/TikTok. Switch to a "Usiku Only" pack if recharge is required.</p>
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* DEBT WATCH SECTION */}
        {stats.upcoming.length > 0 && (
          <Card className="p-6 bg-slate-900 text-slate-100 shadow-2xl">
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] mb-6 flex items-center gap-2 text-amber-500">
              <ShieldAlert size={14} />
              DEBT RECOVERY WATCH
            </h3>
            <div className="space-y-4">
              {stats.upcoming.map((loan: any) => (
                <div key={loan.id} className="p-3 bg-slate-800 rounded-xl border-l-2 border-amber-500 transition-all hover:translate-x-1 cursor-default">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-bold text-slate-200">{loan.counterparty}</span>
                    <span className="text-[10px] font-black text-amber-500">{new Date(loan.dueDate).toLocaleDateString()}</span>
                  </div>
                  <div className="text-lg font-black text-white">TSh {loan.amount.toLocaleString()}</div>
                </div>
              ))}
            </div>
            <p className="text-[10px] text-slate-500 mt-6 italic">Delayed payment will trigger "Aggressive Survival" status.</p>
          </Card>
        )}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>ADD ACCOUNT</DialogTitle>
          </DialogHeader>
          <div className="space-y-6 py-2">
            <Input
              label="Account Name"
              placeholder="e.g. M-Pesa, Airtel Money"
              value={accountName}
              onChange={e => setAccountName(e.target.value)}
              className="rounded-2xl border-slate-200"
              autoFocus
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)} className="rounded-2xl font-bold flex-1">Cancel</Button>
            <Button onClick={handleAddAccount} className="rounded-2xl font-black bg-slate-900 text-white flex-1 hover:bg-slate-800">Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
