import { ReactNode } from 'react'

interface EmptyStateProps {
    title: string
    description: string
    action?: ReactNode
    icon?: ReactNode
}

export function EmptyState({ title, description, action, icon }: EmptyStateProps) {
    return (
        <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-slate-700 flex items-center justify-center text-2xl mb-4">
                {icon || '📄'}
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-slate-100">{title}</h3>
            <p className="text-sm text-gray-500 dark:text-slate-400 mt-1 max-w-sm mb-6">
                {description}
            </p>
            {action}
        </div>
    )
}
