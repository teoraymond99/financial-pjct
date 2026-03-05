import { ReactNode } from 'react'

interface DialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    children: ReactNode
}

export function Dialog({ open, onOpenChange, children }: DialogProps) {
    if (!open) return null
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-slate-900 rounded-xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-auto border border-gray-200 dark:border-slate-700 animate-in fade-in zoom-in-95 duration-200">
                {children}
            </div>
        </div>
    )
}

export function DialogContent({ children, className = '' }: { children: ReactNode; className?: string }) {
    return <div className={`p-6 ${className}`}>{children}</div>
}

export function DialogHeader({ children }: { children: ReactNode }) {
    return <div className="mb-4 space-y-1.5 text-center sm:text-left">{children}</div>
}

export function DialogTitle({ children }: { children: ReactNode }) {
    return <h2 className="text-lg font-semibold leading-none tracking-tight text-gray-900 dark:text-slate-100">{children}</h2>
}

export function DialogFooter({ children }: { children: ReactNode }) {
    return <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2">{children}</div>
}
