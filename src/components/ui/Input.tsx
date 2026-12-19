import type { InputHTMLAttributes } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export function Input({ label, error, className = '', ...props }: InputProps) {
  return (
    <label className="grid gap-1.5 text-sm">
      {label ? <span className="font-medium text-app-text">{label}</span> : null}
      <input
        className={`soft-input w-full rounded-xl border border-app-border bg-surface px-3.5 py-2.5 text-app-text outline-none transition placeholder:text-app-muted/70 focus:border-app-primary focus:ring-2 focus:ring-app-primary/15 ${className}`}
        {...props}
      />
      {error ? <span className="text-xs text-app-danger">{error}</span> : null}
    </label>
  )
}
