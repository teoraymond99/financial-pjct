import { HTMLAttributes, forwardRef } from 'react'

export const Card = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
    ({ className = '', ...props }, ref) => (
        <div
            ref={ref}
            className={`rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 ${className}`}
            {...props}
        />
    )
)
Card.displayName = 'Card'

export const CardHeader = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
    ({ className = '', ...props }, ref) => (
        <div
            ref={ref}
            className={`p-6 border-b border-gray-200 dark:border-slate-700 ${className}`}
            {...props}
        />
    )
)
CardHeader.displayName = 'CardHeader'

export const CardContent = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
    ({ className = '', ...props }, ref) => (
        <div ref={ref} className={`p-6 ${className}`} {...props} />
    )
)
CardContent.displayName = 'CardContent'
