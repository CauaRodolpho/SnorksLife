import type { ButtonHTMLAttributes, ReactNode } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode
  variant?: 'primary' | 'secondary' | 'ghost'
  iconOnly?: boolean
}

const variants = {
  primary: 'bg-app-primary text-white hover:opacity-90',
  secondary: 'bg-surface-muted text-app-text hover:brightness-95 dark:hover:brightness-110',
  ghost: 'bg-transparent text-app-muted hover:bg-surface-muted hover:text-app-text',
}

export function Button({ children, variant = 'primary', iconOnly = false, className = '', ...props }: ButtonProps) {
  return (
    <button
      className={`soft-button inline-flex shrink-0 items-center justify-center gap-2 rounded-xl ${iconOnly ? 'size-11 p-0' : 'px-4 py-2.5'} text-sm font-semibold transition disabled:pointer-events-none disabled:opacity-50 [&>svg]:shrink-0 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
