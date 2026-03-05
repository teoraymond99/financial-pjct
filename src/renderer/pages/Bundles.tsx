import React, { useState, useEffect } from 'react'
import { useAuthStore } from '../stores/auth'
import { Plus, Wifi, Calendar, Zap, AlertTriangle } from 'lucide-react'
import { calculateBundleRunway } from '../../shared/survival-engine'

export const Bundles = () => {
    const user = useAuthStore(s => s.user)
    const [bundles, setBundles] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [showModal, setShowModal] = useState(false)
    const [formData, setFormData] = useState({
        name: '',
        operator: 'Vodacom',
        initialMb: 0,
        mbRemaining: 0,
        cost: 0,
        purchaseDate: new Date().toISOString().split('T')[0],
        expiryDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    })

    useEffect(() => {
        if (user) fetchBundles()
    }, [user])

    const fetchBundles = async () => {
        try {
            const res = await (window as any).electronAPI.getBundles(user?.id)
            setBundles(res)
        } catch (e) {
            console.error(e)
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            const res = await (window as any).electronAPI.addBundle({
                ...formData,
                userId: user?.id,
                purchaseDate: new Date(formData.purchaseDate).getTime(),
                expiryDate: new Date(formData.expiryDate).getTime()
            })
            if (res.success) {
                setShowModal(false)
                fetchBundles()
            }
        } catch (e) {
            console.error(e)
        }
    }

    const getOperatorColor = (op: string) => {
        switch (op.toLowerCase()) {
            case 'vodacom': return 'bg-red-500 text-white'
            case 'tigo': return 'bg-blue-500 text-white'
            case 'airtel': return 'bg-red-600 text-white'
            case 'halotel': return 'bg-orange-500 text-white'
            case 'ttcl': return 'bg-blue-600 text-white'
            default: return 'bg-slate-500 text-white'
        }
    }

    return (
        <div className="p-6 space-y-6 max-w-7xl mx-auto">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Internet Bundles</h1>
                    <p className="text-slate-500 dark:text-slate-400">Track data usage and avoid blackouts</p>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-all shadow-lg shadow-blue-500/20"
                >
                    <Plus size={20} />
                    New Bundle
                </button>
            </div>

            {loading ? null : bundles.length === 0 ? (
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-12 text-center border-2 border-dashed border-slate-200 dark:border-slate-800">
                    <Wifi className="mx-auto text-slate-300 dark:text-slate-700 mb-4" size={48} />
                    <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">No Active Bundles</h2>
                    <p className="text-slate-500 dark:text-slate-400 mb-6">Add your first internet bundle to start tracking your data runway.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {bundles.map(bundle => {
                        const runway = calculateBundleRunway({
                            initialMb: bundle.initialMb,
                            mbRemaining: bundle.mbRemaining,
                            purchaseDate: new Date(bundle.purchaseDate),
                            expiryDate: new Date(bundle.expiryDate)
                        })
                        const usagePct = ((bundle.initialMb - bundle.mbRemaining) / bundle.initialMb) * 100

                        return (
                            <div key={bundle.id} className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800 transition-all hover:shadow-md">
                                <div className="flex justify-between items-start mb-4">
                                    <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${getOperatorColor(bundle.operator)}`}>
                                        {bundle.operator}
                                    </div>
                                    {runway < 1 && (
                                        <div className="text-red-500 animate-pulse">
                                            <AlertTriangle size={20} />
                                        </div>
                                    )}
                                </div>
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">{bundle.name}</h3>
                                <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-sm mb-4">
                                    <Calendar size={14} />
                                    Expires: {new Date(bundle.expiryDate).toLocaleDateString()}
                                </div>

                                <div className="space-y-4">
                                    <div className="flex justify-between items-end">
                                        <div>
                                            <span className="text-2xl font-bold text-slate-900 dark:text-white">{bundle.mbRemaining}</span>
                                            <span className="text-slate-500 text-sm ml-1">MB left</span>
                                        </div>
                                        <div className="text-right">
                                            <span className="text-slate-500 text-xs">Total: {bundle.initialMb}MB</span>
                                        </div>
                                    </div>

                                    <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                                        <div
                                            className={`h-full transition-all duration-1000 ${runway < 1 ? 'bg-red-500' : runway < 3 ? 'bg-orange-500' : 'bg-blue-500'}`}
                                            style={{ width: `${Math.min(100, 100 - usagePct)}%` }}
                                        />
                                    </div>

                                    <div className="flex items-center gap-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl text-blue-700 dark:text-blue-300 text-sm">
                                        <Zap size={16} />
                                        <span>Estimated Runway: <strong>{runway.toFixed(1)} days</strong></span>
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}

            {/* Modal for adding bundle */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-md p-8 shadow-2xl animate-in zoom-in duration-200">
                        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">New Internet Bundle</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Bundle Name</label>
                                <input
                                    required
                                    className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                                    value={formData.name}
                                    onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
                                    placeholder="e.g. Daily Campus Bundle"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Operator</label>
                                    <select
                                        className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                                        value={formData.operator}
                                        onChange={e => setFormData(p => ({ ...p, operator: e.target.value }))}
                                    >
                                        <option>Vodacom</option>
                                        <option>Tigo</option>
                                        <option>Airtel</option>
                                        <option>Halotel</option>
                                        <option>TTCL</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Cost (TZS)</label>
                                    <input
                                        required
                                        type="number"
                                        className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                                        value={formData.cost}
                                        onChange={e => setFormData(p => ({ ...p, cost: Number(e.target.value) }))}
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Initial Data (MB)</label>
                                    <input
                                        required
                                        type="number"
                                        className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                                        value={formData.initialMb}
                                        onChange={e => {
                                            const v = Number(e.target.value)
                                            setFormData(p => ({ ...p, initialMb: v, mbRemaining: v }))
                                        }}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Current Data (MB)</label>
                                    <input
                                        required
                                        type="number"
                                        className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                                        value={formData.mbRemaining}
                                        onChange={e => setFormData(p => ({ ...p, mbRemaining: Number(e.target.value) }))}
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Purchase Date</label>
                                    <input
                                        required
                                        type="date"
                                        className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                                        value={formData.purchaseDate}
                                        onChange={e => setFormData(p => ({ ...p, purchaseDate: e.target.value }))}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Expiry Date</label>
                                    <input
                                        required
                                        type="date"
                                        className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                                        value={formData.expiryDate}
                                        onChange={e => setFormData(p => ({ ...p, expiryDate: e.target.value }))}
                                    />
                                </div>
                            </div>
                            <div className="flex gap-4 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 py-3 text-slate-600 dark:text-slate-400 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/20 transition-all"
                                >
                                    Add Bundle
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
