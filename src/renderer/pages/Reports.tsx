import { useState, useEffect } from 'react'
import { Card } from '../components/ui/Card'
import { useAuthStore } from '../stores/auth'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts'
import { Download, TrendingDown, Zap, ShieldAlert } from 'lucide-react'

export function Reports() {
  const user = useAuthStore(s => s.user)
  const [report, setReport] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadReport()
  }, [user])

  async function loadReport() {
    if (window.electronAPI && user) {
      try {
        const data = await window.electronAPI.getStats(user.id)
        if (data && data.reportData) {
          setReport(data.reportData)
        }
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
  }

  const handleExport = () => {
    alert('Exporting Survival Report to PDF (Demo)... 📁')
  }

  if (loading) return null
  if (!report) return null

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black uppercase tracking-tight text-slate-900 dark:text-white">Survival Analytics</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium font-mono lowercase">Read-only diagnostic turnover data.</p>
        </div>
        <button
          onClick={handleExport}
          className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-black uppercase hover:bg-slate-800 transition-colors shadow-lg shadow-slate-900/20"
        >
          <Download size={14} /> Export PDF
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* BURN RATE TREND */}
        <Card className="p-6 shadow-sm overflow-hidden">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg">
              <TrendingDown size={20} />
            </div>
            <div>
              <h3 className="text-sm font-black uppercase tracking-widest text-slate-400">Cash Burn Trend</h3>
              <p className="text-xs font-bold text-slate-700 dark:text-slate-200">Daily weighted spend rate</p>
            </div>
          </div>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={report.burnRateTrend}>
                <defs>
                  <linearGradient id="colorBurn" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#88888822" />
                <XAxis dataKey="date" hide />
                <YAxis hide domain={['dataMin', 'dataMax + 1000']} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '12px', fontSize: '10px' }}
                  itemStyle={{ color: '#ef4444' }}
                />
                <Area type="monotone" dataKey="burn" stroke="#ef4444" strokeWidth={3} fillOpacity={1} fill="url(#colorBurn)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* FEE LEAKAGE REPORT */}
        <Card className="p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-lg">
              <ShieldAlert size={20} />
            </div>
            <div>
              <h3 className="text-sm font-black uppercase tracking-widest text-slate-400">Fee Leakage Analysis</h3>
              <p className="text-xs font-bold text-slate-700 dark:text-slate-200">M-Pesa Tax vs Turnover (%)</p>
            </div>
          </div>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={report.feeLeakage}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#88888822" />
                <XAxis dataKey="date" hide />
                <YAxis hide />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '12px', fontSize: '10px' }}
                  cursor={{ fill: 'transparent' }}
                />
                <Bar dataKey="pct" radius={[4, 4, 0, 0]}>
                  {report.feeLeakage.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={entry.pct > 5 ? '#ef4444' : entry.pct > 2 ? '#f59e0b' : '#10b981'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* DATA SURVIVAL REPORT */}
        <Card className="p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg">
              <Zap size={20} />
            </div>
            <div>
              <h3 className="text-sm font-black uppercase tracking-widest text-slate-400">Data Lifecycle Report</h3>
              <p className="text-xs font-bold text-slate-700 dark:text-slate-200">Consumption Velocity vs Expiry Deadlines</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {report.dataSurvival.map((item: any, idx: number) => (
              <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                <p className="text-[10px] font-black uppercase text-slate-400 mb-2">Measured at {item.date}</p>
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-2xl font-black text-slate-900 dark:text-white">{item.remaining.toFixed(1)}d</p>
                    <p className="text-[10px] font-bold text-slate-500 uppercase">Runway Remaining</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-black text-indigo-500">{item.dailyAvg.toFixed(0)} MB</p>
                    <p className="text-[9px] font-bold text-slate-500 uppercase">Avg daily burn</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
