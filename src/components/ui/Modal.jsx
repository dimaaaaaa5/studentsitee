/* oxlint-disable jsx-a11y/no-noninteractive-element-interactions -- onKeyDown on role="dialog" implements the focus trap (WAI-ARIA dialog pattern) */
import { useCallback, useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { useEscapeKey } from '@/hooks/useEscapeKey'
import { useLockBodyScroll } from '@/hooks/useLockBodyScroll'
import { cn } from '@/utils/cn'
import { IconButton } from './IconButton'

const SIZES = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' }
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])'

/**
 * Accessible dialog: portal, overlay, Esc / backdrop close, focus trap,
 * focus restore, body scroll lock. On mobile it docks to the bottom as a sheet.
 */
export function Modal({
  open,
  onClose,
  title,
  description,
  size = 'md',
  footer,
  closeOnOverlay = true,
  ariaLabel,
  className,
  bodyClassName,
  children,
}) {
  const panelRef = useRef(null)
  const titleId = useId()
  const descId = useId()

  useLockBodyScroll(open)
  useEscapeKey(onClose, open)

  // Move focus into the dialog and restore it on close.
  useEffect(() => {
    if (!open) return
    const previouslyFocused = document.activeElement
    const panel = panelRef.current
    const first = panel?.querySelector('[data-autofocus]') ?? panel?.querySelector(FOCUSABLE)
    ;(first ?? panel)?.focus()
    return () => previouslyFocused?.focus?.()
  }, [open])

  const trapFocus = useCallback((e) => {
    if (e.key !== 'Tab') return
    const nodes = [...panelRef.current.querySelectorAll(FOCUSABLE)]
    if (nodes.length === 0) return
    const first = nodes[0]
    const last = nodes.at(-1)
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }, [])

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      <div
        className="absolute inset-0 bg-overlay backdrop-blur-sm animate-fade-in"
        onClick={closeOnOverlay ? onClose : undefined}
        aria-hidden
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={!title ? ariaLabel : undefined}
        aria-labelledby={title ? titleId : undefined}
        aria-describedby={description ? descId : undefined}
        tabIndex={-1}
        onKeyDown={trapFocus}
        className={cn(
          'relative flex max-h-[92dvh] w-full flex-col overflow-hidden border border-line bg-surface shadow-pop animate-scale-in',
          'rounded-t-panel sm:rounded-panel',
          SIZES[size],
          className,
        )}
      >
        {(title || description) && (
          <header className="flex items-start gap-4 border-b border-line px-6 pt-6 pb-4">
            <div className="min-w-0 flex-1">
              {title && (
                <h2 id={titleId} className="text-heading">
                  {title}
                </h2>
              )}
              {description && (
                <p id={descId} className="mt-1 text-sm text-muted">
                  {description}
                </p>
              )}
            </div>
            <IconButton icon={X} label="Закрити" variant="ghost" size="sm" onClick={onClose} className="-mt-1 -mr-2" />
          </header>
        )}
        {!title && !description && (
          <IconButton
            icon={X}
            label="Закрити"
            size="sm"
            onClick={onClose}
            className="absolute top-3 right-3 z-10 border-white/15 bg-black/35 text-white backdrop-blur-sm hover:bg-black/55 hover:text-white"
          />
        )}
        <div className={cn('flex-1 overflow-y-auto px-6 py-5', bodyClassName)}>{children}</div>
        {footer && (
          <footer className="flex flex-col-reverse gap-2 border-t border-line px-6 py-4 sm:flex-row sm:justify-end">
            {footer}
          </footer>
        )}
      </div>
    </div>,
    document.body,
  )
}
