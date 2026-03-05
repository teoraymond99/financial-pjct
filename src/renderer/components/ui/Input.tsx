import { InputHTMLAttributes, forwardRef } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    label?: string
    error?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
    ({ className = '', label, error, ...props }, ref) => {
        return (
            <div className="w-full">
                {label && (
                    <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
                        {label}
                    </label>
                )}
                <input
                    ref={ref}
                    className={`
            w-full px-3 py-2 rounded-lg border bg-white dark:bg-slate-900 text-sm transition-colors
            focus:outline-none focus:ring-2 focus:ring-offset-1
            ${error
                            ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                            : 'border-gray-300 dark:border-slate-600 focus:border-primary focus:ring-primary'
                        }
            disabled:opacity-50 disabled:bg-gray-50 dark:disabled:bg-slate-800
            ${className}
          `}
                    {...props}
                />
                {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
            </div>
        )
    }
)

Input.displayName = 'Input'
