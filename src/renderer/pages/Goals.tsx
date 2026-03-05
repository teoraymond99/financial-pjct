import { useState, useEffect } from 'react'
import { Card } from '../components/ui/Card'
import { useAuthStore } from '../stores/auth'
import { AlertCircle, CheckCircle2, Plus, ShieldAlert, Target, Save } from 'lucide-react'

export function Goals() {
  const user = useAuthStore(s => s.user)
  const [manualGoals, setManualGoals] = useState<any[]>([])
  const [costs, setCosts] = useState({
    foodDaily: 0,
    dataDaily: 0,
    transportDaily: 0,
    housingDaily: 0,
    otherDaily: 0
  })
  const [smartBudget, setSmartBudget] = useState<any>(null)
  const [showAdd, setShowAdd] = useState(false)
  const [newGoal, setNewGoal] = useState({
    name: '',
    targetAmount: '',
    type: 'short_term',
    targetDate: '',
    priority: 'medium'
  })

  useEffect(() => {
    loadData()
  }, [user])

  async function loadData() {
    if (window.electronAPI && user) {
      try {
        const data = await window.electronAPI.getStats(user.id)
        if (data) {
          setManualGoals(data.manualGoals || [])
          setCosts(data.survivalCosts || costs)
          setSmartBudget(data.smartBudget || null)
        }
      } catch (e) {
        console.error(e)
      }
    }
  }

  async function handleUpdateCosts() {
    if (window.electronAPI && user) {
      await window.electronAPI.updateSurvivalCosts({ userId: user.id, ...costs })
      loadData()
    }
  }

  async function deleteGoal(id: string) {
    if (window.electronAPI) {
      await window.electronAPI.deleteGoal({ goalId: id })
      loadData()
    }
  }

  if (!user) return null;

  return (
    <div className="space-y-8 pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black uppercase tracking-tight text-slate-900 dark:text-white">Resource Allocation Firewall</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium font-mono lowercase">Deterministic saving constraints.</p>
        </div>
        <div className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest shadow-lg ${!smartBudget ? 'bg-slate-900 text-white' :
          smartBudget.status === 'stable' ? 'bg-emerald-600 text-white' :
            smartBudget.status === 'limited' ? 'bg-amber-600 text-white' :
              'bg-red-600 text-white'
          }`}>
          {smartBudget?.message || 'SURVIVAL ENGINE ACTIVE'}
        </div>
      </div>

      {/* SURVIVAL FLOOR SETTINGS */}
      <Card className="p-6 border-2 border-slate-900 dark:border-slate-800 shadow-xl bg-slate-50/50 dark:bg-slate-900/30">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-slate-900 text-white rounded-lg">
            <ShieldAlert size={20} />
          </div>
          <div>
            <h2 className="text-sm font-black uppercase tracking-widest text-slate-900 dark:text-white">Mandatory Daily Floor</h2>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter text-red-600">Savings blocked if individual cost is not met</p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          {(['foodDaily', 'dataDaily', 'transportDaily', 'housingDaily', 'otherDaily'] as const).map(key => (
            <div key={key}>
              <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">{key.replace('Daily', '')}</label>
              <input
                type="number"
                value={costs[key]}
                onChange={e => setCosts({ ...costs, [key]: Number(e.target.value) })}
                className="w-full bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-sm font-black focus:border-slate-900 outline-none transition-all"
              />
            </div>
          ))}
        </div>
        <div className="flex justify-between items-center">
          <button
            onClick={handleUpdateCosts}
            className="flex items-center gap-2 px-6 py-2 bg-slate-900 text-white rounded-xl text-xs font-black uppercase hover:bg-slate-800 transition-all shadow-lg"
          >
            <Save size={14} /> Commit Baselines
          </button>

          <div className="text-right">
            <p className="text-[10px] font-black text-slate-400 uppercase">Daily Burn Threshold</p>
            <p className="text-lg font-black text-slate-900 dark:text-white">{(costs.foodDaily + costs.dataDaily + costs.transportDaily + costs.housingDaily + costs.otherDaily).toLocaleString()} TZS/day</p>
          </div>
        </div>
      </Card>

      {/* GOALS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* ADD GOAL FORM */}
        <Card className="p-6 border-2 border-dashed border-slate-300 dark:border-slate-800 bg-transparent hover:border-slate-900 transition-colors flex flex-col justify-center items-center text-center">
          {!showAdd ? (
            <button
              onClick={() => setShowAdd(true)}
              className="flex flex-col items-center gap-4 group w-full h-full py-8"
            >
              <div className="p-4 bg-slate-100 dark:bg-slate-900 rounded-full text-slate-400 group-hover:text-slate-900 group-hover:bg-slate-200 dark:group-hover:bg-slate-800 transition-all">
                <Plus size={32} />
              </div>
              <p className="text-xs font-black uppercase text-slate-500">Create Savings Protocol</p>
            </button>
          ) : (
            <div className="w-full space-y-4">
              <input
                placeholder="GOAL NAME"
                value={newGoal.name}
                onChange={e => setNewGoal({ ...newGoal, name: e.target.value })}
                className="w-full bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-black outline-none"
              />

              <div className="grid grid-cols-2 gap-2">
                <select
                  value={newGoal.type}
                  onChange={e => setNewGoal({ ...newGoal, type: e.target.value })}
                  className="w-full bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-black outline-none"
                >
                  <option value="short_term">SHORT-TERM</option>
                  <option value="mid_term">MID-TERM</option>
                  <option value="long_term">LONG-TERM</option>
                </select>
                <select
                  value={newGoal.priority}
                  onChange={e => setNewGoal({ ...newGoal, priority: e.target.value })}
                  className="w-full bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-black outline-none"
                >
                  <option value="high">HIGH PRIORITY</option>
                  <option value="medium">MEDIUM PRIORITY</option>
                  <option value="low">LOW PRIORITY</option>
                </select>
              </div>

              <input
                placeholder="TARGET AMOUNT (TZS)"
                type="number"
                value={newGoal.targetAmount}
                onChange={e => setNewGoal({ ...newGoal, targetAmount: e.target.value })}
                className="w-full bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-black outline-none"
              />
              <input
                type="date"
                value={newGoal.targetDate}
                onChange={e => setNewGoal({ ...newGoal, targetDate: e.target.value })}
                className="w-full bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-black outline-none"
              />
              <div className="flex gap-2">
                <button
                  onClick={async () => {
                    const res = await window.electronAPI.addGoal({
                      userId: user.id,
                      ...newGoal,
                      targetAmount: Number(newGoal.targetAmount)
                    })
                    if (res.success) {
                      setShowAdd(false)
                      setNewGoal({ name: '', targetAmount: '', type: 'short_term', targetDate: '', priority: 'medium' })
                      loadData()
                    } else {
                      alert(res.error) // Instant rejection alert
                    }
                  }}
                  className="flex-1 bg-slate-900 text-white rounded-xl py-2 text-xs font-black uppercase shadow-lg shadow-slate-900/20"
                >
                  COMMIT PROTOCOL
                </button>
                <button onClick={() => setShowAdd(false)} className="flex-1 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-xl py-2 text-xs font-black uppercase">Abort</button>
              </div>
            </div>
          )}
        </Card>

        {/* LIST GOALS */}
        {manualGoals.map(goal => {
          const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);
          const daysLeft = goal.targetDate ? Math.max(1, (new Date(goal.targetDate).getTime() - Date.now()) / (24 * 60 * 60 * 1000)) : 30;
          const requiredDaily = remaining / daysLeft;
          const isBlocked = requiredDaily > (smartBudget?.safeSavingCapacity || 0);

          return (
            <Card key={goal.id} className={`p-6 relative overflow-hidden group border-2 ${isBlocked ? 'border-red-600/50 bg-red-50/5 dark:bg-red-900/5' : 'border-slate-100 dark:border-slate-800'}`}>
              <div className="flex justify-between items-start mb-4">
                <div className={`p-2 rounded-lg ${isBlocked ? 'bg-red-600 text-white' : 'bg-slate-100 dark:bg-slate-900 text-slate-500'}`}>
                  <Target size={20} />
                </div>
                <button
                  onClick={() => deleteGoal(goal.id)}
                  className="opacity-0 group-hover:opacity-100 p-2 text-slate-400 hover:text-red-500 transition-all font-black text-xs"
                >
                  TERMINATE
                </button>
              </div>

              <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase mb-1 line-clamp-1">{goal.name}</h3>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-6">{goal.type.replace('_', ' ')}</p>

              <div className="space-y-4">
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Required Daily</p>
                    <p className={`text-xl font-black ${isBlocked ? 'text-red-600' : 'text-slate-900 dark:text-white'}`}>
                      {requiredDaily.toLocaleString(undefined, { maximumFractionDigits: 0 })} <span className="text-[10px]">TZS</span>
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Deadline</p>
                    <p className="text-xs font-black text-slate-700 dark:text-slate-300">
                      {goal.targetDate ? new Date(goal.targetDate).toLocaleDateString() : 'INDETERMINATE'}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    {isBlocked ? (
                      <>
                        <AlertCircle size={16} className="text-red-600" />
                        <span className="text-[10px] font-black uppercase text-red-600">INSUFFICIENT CAPACITY: SURVIVAL AT RISK</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 size={16} className="text-emerald-500" />
                        <span className="text-[10px] font-black uppercase text-emerald-600">PROTOCOL ACTIVE: GOAL FEASIBLE</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  )
}
