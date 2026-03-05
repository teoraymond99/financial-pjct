import { useEffect, useState } from 'react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { EmptyState } from '../components/EmptyState'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../components/ui/Dialog'
import { useAuthStore } from '../stores/auth'

export function Transactions() {
  const user = useAuthStore(s => s.user)
  const [transactions, setTransactions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [newTx, setNewTx] = useState({ amount: '', fee: '0', isMobileMoney: false, memo: '' })

  useEffect(() => {
    loadData()
  }, [user])

  async function loadData() {
    try {
      if (window.electronAPI && user) {
        const data = await window.electronAPI.getTransactions(user.id)
        setTransactions(data)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  async function handleAddTransaction() {
    if (!newTx.amount || !window.electronAPI) return

    try {
      const result = await window.electronAPI.addTransaction({
        userId: user?.id,
        amount: parseFloat(newTx.amount),
        fee: parseFloat(newTx.fee || '0'),
        isMobileMoney: newTx.isMobileMoney,
        memo: newTx.memo
      })

      if (result.success) {
        setIsDialogOpen(false)
        setNewTx({ amount: '', fee: '0', isMobileMoney: false, memo: '' })
        loadData()
      } else {
        alert('Failed to save: ' + result.error)
      }
    } catch (e) {
      console.error('Frontend error:', e)
      alert('Error: ' + String(e))
    }
  }

  const [searchQuery, setSearchQuery] = useState('')

  const filteredTransactions = transactions.filter(tx =>
    tx.memo?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    tx.amount.toString().includes(searchQuery)
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-slate-100">Transactions</h1>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">Track income and expenses.</p>
        </div>
        <div className="scale-75 origin-right">
          <Button onClick={() => setIsDialogOpen(true)}>+ Add Transaction</Button>
        </div>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Transaction</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <Input
              label="Amount (TSh)"
              type="number"
              placeholder="0.00"
              value={newTx.amount}
              onChange={e => setNewTx({ ...newTx, amount: e.target.value })}
              autoFocus
            />
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Fee (M-Pesa etc)"
                type="number"
                placeholder="0"
                value={newTx.fee}
                onChange={e => setNewTx({ ...newTx, fee: e.target.value })}
              />
              <div className="flex flex-col">
                <label className="text-sm font-medium mb-1">Type</label>
                <label className="flex items-center gap-2 mt-2 cursor-pointer">
                  <input
                    type="checkbox"
                    className="rounded border-gray-300"
                    checked={newTx.isMobileMoney}
                    onChange={e => setNewTx({ ...newTx, isMobileMoney: e.target.checked })}
                  />
                  <span className="text-sm">Mobile Money</span>
                </label>
              </div>
            </div>
            <Input
              label="Description"
              placeholder="e.g. Lunch at Cafeteria"
              value={newTx.memo}
              onChange={e => setNewTx({ ...newTx, memo: e.target.value })}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleAddTransaction}>Save Transaction</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Card className="overflow-hidden">
        <div className="p-4 border-b border-gray-200 dark:border-slate-700 flex gap-2">
          <Input
            placeholder="Search transactions..."
            className="max-w-xs"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {loading ? null : filteredTransactions.length === 0 ? (
          <EmptyState
            title="No transactions found"
            description={searchQuery ? "Try a different search term." : "Get started by adding your first transaction."}
            icon="💸"
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 dark:bg-slate-900 border-b border-gray-200 dark:border-slate-700">
                <tr>
                  <th className="px-4 py-3 font-medium text-gray-500 dark:text-slate-400">Date</th>
                  <th className="px-4 py-3 font-medium text-gray-500 dark:text-slate-400">Memo</th>
                  <th className="px-4 py-3 font-medium text-gray-500 dark:text-slate-400 text-right">Fee</th>
                  <th className="px-4 py-3 font-medium text-gray-500 dark:text-slate-400 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                {filteredTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-gray-50 dark:hover:bg-slate-750">
                    <td className="px-4 py-3 text-gray-600 dark:text-slate-300">
                      {new Date(tx.date).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col">
                        <span className="text-gray-900 dark:text-slate-100">{tx.memo}</span>
                        {tx.isMobileMoney && <span className="text-[10px] text-blue-500 font-bold uppercase">Mobile Money</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right text-gray-400">
                      {tx.fee > 0 ? `TSh ${tx.fee.toLocaleString()}` : '-'}
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-gray-900 dark:text-slate-100">
                      TSh {tx.amount.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
