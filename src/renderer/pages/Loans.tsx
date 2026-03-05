import React, { useState, useEffect } from 'react'
import { useAuthStore } from '../stores/auth'

interface Loan {
    id: string
    type: 'taken' | 'given'
    counterparty: string
    amount: number
    currency: string
    startDate: Date
    dueDate: Date
    interestRate: number
    status: 'unpaid' | 'partially_paid' | 'paid'
    notes: string
}

export const Loans = () => {
    const user = useAuthStore(s => s.user)
    const [loans, setLoans] = useState<Loan[]>([])
    const [loading, setLoading] = useState(true)
    const [showAddModal, setShowAddModal] = useState(false)
    const [newLoan, setNewLoan] = useState<Partial<Loan>>({
        type: 'taken',
        currency: user?.currency || 'TZS',
        status: 'unpaid',
        interestRate: 0
    })

    const fetchLoans = async () => {
        if (!user) return
        const data = await (window as any).electronAPI.getLoans(user.id)
        setLoans(data)
        setLoading(false)
    }

    useEffect(() => {
        fetchLoans()
    }, [user])

    const handleAddLoan = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!user) return
        const res = await (window as any).electronAPI.addLoan({
            ...newLoan,
            userId: user.id,
            startDate: new Date(newLoan.startDate || new Date()),
            dueDate: new Date(newLoan.dueDate || new Date())
        })
        if (res.success) {
            setShowAddModal(false)
            fetchLoans()
        }
    }

    const loansTaken = loans.filter(l => l.type === 'taken')
    const loansGiven = loans.filter(l => l.type === 'given')

    const totalTaken = loansTaken.filter(l => l.status !== 'paid').reduce((sum, l) => sum + l.amount, 0)
    const totalGiven = loansGiven.filter(l => l.status !== 'paid').reduce((sum, l) => sum + l.amount, 0)

    return (
        <div className="p-8 space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Loan Management</h1>
                    <p className="text-slate-500 dark:text-slate-400">Track your debts and receivables</p>
                </div>
                <button
                    onClick={() => setShowAddModal(true)}
                    className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/20 transition-all flex items-center gap-2"
                >
                    <span>+ Add New Loan</span>
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Total Debts (Loans Taken)</p>
                    <p className="text-3xl font-bold text-red-600">{totalTaken.toLocaleString()} {user?.currency}</p>
                </div>
                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Total Receivables (Loans Given)</p>
                    <p className="text-3xl font-bold text-green-600">{totalGiven.toLocaleString()} {user?.currency}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Loans Taken */}
                <div className="space-y-4">
                    <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                        <span className="w-2 h-6 bg-red-500 rounded-full"></span>
                        Loans I Owe
                    </h2>
                    <div className="space-y-4">
                        {loansTaken.length === 0 ? (
                            <p className="text-slate-500 dark:text-slate-400 italic">No loans taken yet.</p>
                        ) : (
                            loansTaken.map(loan => (
                                <LoanCard key={loan.id} loan={loan} />
                            ))
                        )}
                    </div>
                </div>

                {/* Loans Given */}
                <div className="space-y-4">
                    <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                        <span className="w-2 h-6 bg-green-500 rounded-full"></span>
                        Loans Owed to Me
                    </h2>
                    <div className="space-y-4">
                        {loansGiven.length === 0 ? (
                            <p className="text-slate-500 dark:text-slate-400 italic">No loans given yet.</p>
                        ) : (
                            loansGiven.map(loan => (
                                <LoanCard key={loan.id} loan={loan} />
                            ))
                        )}
                    </div>
                </div>
            </div>

            {showAddModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl shadow-2xl p-8 border border-slate-200 dark:border-slate-800">
                        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Add New Loan Record</h2>
                        <form onSubmit={handleAddLoan} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1">Loan Type</label>
                                    <select
                                        className="w-full p-2 rounded-lg border dark:bg-slate-800 dark:border-slate-700"
                                        value={newLoan.type}
                                        onChange={e => setNewLoan({ ...newLoan, type: e.target.value as any })}
                                    >
                                        <option value="taken">Loan Taken (Payable)</option>
                                        <option value="given">Loan Given (Receivable)</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">{newLoan.type === 'taken' ? 'Lender' : 'Borrower'} Name</label>
                                    <input
                                        type="text" required
                                        className="w-full p-2 rounded-lg border dark:bg-slate-800 dark:border-slate-700"
                                        onChange={e => setNewLoan({ ...newLoan, counterparty: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1">Amount</label>
                                    <input
                                        type="number" required
                                        className="w-full p-2 rounded-lg border dark:bg-slate-800 dark:border-slate-700"
                                        onChange={e => setNewLoan({ ...newLoan, amount: Number(e.target.value) })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Interest Rate (%)</label>
                                    <input
                                        type="number" step="0.01"
                                        className="w-full p-2 rounded-lg border dark:bg-slate-800 dark:border-slate-700"
                                        onChange={e => setNewLoan({ ...newLoan, interestRate: Number(e.target.value) })}
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1">Start Date</label>
                                    <input
                                        type="date" required
                                        className="w-full p-2 rounded-lg border dark:bg-slate-800 dark:border-slate-700"
                                        onChange={e => setNewLoan({ ...newLoan, startDate: new Date(e.target.value) })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Due Date</label>
                                    <input
                                        type="date" required
                                        className="w-full p-2 rounded-lg border dark:bg-slate-800 dark:border-slate-700"
                                        onChange={e => setNewLoan({ ...newLoan, dueDate: new Date(e.target.value) })}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Notes</label>
                                <textarea
                                    className="w-full p-2 rounded-lg border dark:bg-slate-800 dark:border-slate-700"
                                    onChange={e => setNewLoan({ ...newLoan, notes: e.target.value })}
                                ></textarea>
                            </div>
                            <div className="flex gap-4 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowAddModal(false)}
                                    className="flex-1 py-2 bg-slate-100 dark:bg-slate-800 rounded-lg font-medium"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 py-2 bg-blue-600 text-white rounded-lg font-medium shadow-lg shadow-blue-500/20"
                                >
                                    Save Loan
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}

const LoanCard = ({ loan }: { loan: Loan }) => {
    const isOverdue = new Date(loan.dueDate) < new Date() && loan.status !== 'paid'

    return (
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
                <div>
                    <h3 className="font-bold text-slate-900 dark:text-white">{loan.counterparty}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Due: {new Date(loan.dueDate).toLocaleDateString()}</p>
                </div>
                <div className="text-right">
                    <p className="font-bold text-slate-900 dark:text-white">{loan.amount.toLocaleString()} {loan.currency}</p>
                    <StatusBadge status={loan.status} overdue={isOverdue} />
                </div>
            </div>
            {loan.notes && (
                <p className="text-sm text-slate-600 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-3 mt-3">
                    {loan.notes}
                </p>
            )}
        </div>
    )
}

const StatusBadge = ({ status, overdue }: { status: string, overdue: boolean }) => {
    const colors = {
        paid: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
        partially_paid: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
        unpaid: overdue
            ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
            : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400'
    }

    return (
        <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-1 rounded-md ${colors[status as keyof typeof colors]}`}>
            {overdue && status !== 'paid' ? 'Overdue' : status.replace('_', ' ')}
        </span>
    )
}
