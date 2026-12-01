import { useEffect, useRef, type HTMLAttributes } from 'react'
import { createPortal } from 'react-dom'

type Props = HTMLAttributes<HTMLDivElement> & { label: string; onClose: () => void }

export function ModalDialog({ label, onClose, children, className = '', ...props }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const close = useRef(onClose)
  close.current = onClose
  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    root.current?.focus()
    const focusable = () => Array.from(root.current?.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"]') ?? []).filter(element => element.getClientRects().length > 0)
    const keydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); close.current(); return }
      if (event.key !== 'Tab') return
      const items = focusable()
      const first = items[0]
      const last = items[items.length - 1]
      if (!first) { event.preventDefault(); root.current?.focus(); return }
      if (event.shiftKey && (document.activeElement === first || document.activeElement === root.current)) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && (document.activeElement === last || document.activeElement === root.current)) { event.preventDefault(); first.focus() }
    }
    const containFocus = (event: FocusEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) root.current?.focus()
    }
    document.addEventListener('keydown', keydown)
    document.addEventListener('focusin', containFocus)
    return () => {
      document.removeEventListener('keydown', keydown)
      document.removeEventListener('focusin', containFocus)
      document.body.style.overflow = overflow
      previous?.focus()
    }
  }, [])
  return createPortal(<div {...props} ref={root} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} className={`modal-root ${className}`}>{children}</div>, document.body)
}
