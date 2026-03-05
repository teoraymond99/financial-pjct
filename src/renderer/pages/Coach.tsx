import { useState, useEffect } from 'react'
import { Card } from '../components/ui/Card'
import { useAuthStore } from '../stores/auth'


export function Coach() {
  const user = useAuthStore(s => s.user)
  const [mentor, setMentor] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadMentor()
  }, [user])

  async function loadMentor() {
    if (window.electronAPI && user) {
      try {
        const data = await window.electronAPI.getStats(user.id)
        if (data && data.mentorVerdict) {
          setMentor(data.mentorVerdict)
        }
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
  }

  if (loading) return null; // No loading text.
  if (!mentor) return null

  return (
    <div className="space-y-6">
      <div className="flex flex-col">
        <h1 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Diagnostic Engine</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Math-based risk assessment. No bias.</p>
      </div>

      <Card className={`p-8 border-2 shadow-2xl relative overflow-hidden ${mentor.riskLevel === 'RED' ? 'border-red-600 bg-red-50/10' :
        mentor.riskLevel === 'AMBER' ? 'border-amber-500 bg-amber-50/10' :
          'border-emerald-500 bg-emerald-50/10'
        }`}>
        <div className="flex flex-col items-center text-center relative z-10">
          <div className="mb-4">
            <span className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.2em] ${mentor.riskLevel === 'RED' ? 'bg-red-600 text-white' :
              mentor.riskLevel === 'AMBER' ? 'bg-amber-500 text-white' :
                'bg-emerald-500 text-white'
              }`}>
              Risk Level: {mentor.riskLevel}
            </span>
          </div>

          <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-6 leading-tight max-w-2xl px-4">
            {mentor.verdict}
          </h2>

          <div className="p-4 bg-slate-900 text-emerald-400 font-mono text-[10px] rounded-xl border border-slate-800 shadow-inner w-full max-w-md text-left">
            <p className="mb-1 uppercase font-black opacity-50">&gt; SYSTEM_READY</p>
            <p className="mb-1 text-white opacity-80">&gt; Timestamp: {new Date().toISOString()}</p>
            <p>&gt; Integrity: PASS</p>
          </div>
        </div>
      </Card>
    </div>
  )
}
