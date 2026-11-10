/* oxlint-disable jsx-a11y/no-static-element-interactions, jsx-a11y/role-has-required-aria-props -- menu role is dynamic (menu/listbox); aria-selected is always set for options via an expression */
import { useCallback, useId, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { useClickOutside } from '@/hooks/useClickOutside'
import { useEscapeKey } from '@/hooks/useEscapeKey'
import { cn } from '@/utils/cn'
import { buttonSizes, buttonVariants } from './styles'

/**
 * Generic popover menu.
 *
 *   <Dropdown trigger={(props) => <IconButton {...props} … />}>
 *     {({ close }) => <DropdownItem onSelect={…}>…</DropdownItem>}
 *   </Dropdown>
 *
 * `trigger` receives the props (ref, onClick, aria-*) it must spread.
 * Supports Esc, outside click, and Arrow/Home/End keyboard navigation.
 */
export function Dropdown({ trigger, align = 'start', width = 'w-56', menuRole = 'menu', className, children }) {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef(null)
  const menuRef = useRef(null)
  const menuId = useId()

  const close = useCallback(() => setOpen(false), [])
  const closeAndFocus = useCallback(() => {
    setOpen(false)
    triggerRef.current?.focus()
  }, [])

  useClickOutside([triggerRef, menuRef], close, open)
  useEscapeKey(closeAndFocus, open)

  const focusItem = (index) => {
    const items = [...(menuRef.current?.querySelectorAll('[role^="menuitem"],[role="option"]') ?? [])]
    if (!items.length) return
    items.at(index % items.length)?.focus()
  }

  const onMenuKeyDown = (e) => {
    const items = [...menuRef.current.querySelectorAll('[role^="menuitem"],[role="option"]')]
    const current = items.indexOf(document.activeElement)
    const map = { ArrowDown: current + 1, ArrowUp: current - 1, Home: 0, End: -1 }
    if (e.key in map) {
      e.preventDefault()
      focusItem(map[e.key])
    } else if (e.key === 'Tab') {
      close()
    }
  }

  const triggerProps = {
    ref: triggerRef,
    'aria-haspopup': menuRole,
    'aria-expanded': open,
    'aria-controls': open ? menuId : undefined,
    onClick: () => setOpen((o) => !o),
    onKeyDown: (e) => {
      if (e.key === 'ArrowDown' && !open) {
        e.preventDefault()
        setOpen(true)
        requestAnimationFrame(() => focusItem(0))
      }
    },
  }

  return (
    <div className={cn('relative inline-flex', className)}>
      {trigger(triggerProps, open)}
      {open && (
        <div
          ref={menuRef}
          id={menuId}
          role={menuRole}
          onKeyDown={onMenuKeyDown}
          className={cn(
            'absolute top-full z-40 mt-2 origin-top overflow-hidden rounded-card border border-line bg-surface p-1.5 shadow-pop animate-scale-in',
            align === 'end' ? 'right-0' : 'left-0',
            width,
          )}
        >
          {typeof children === 'function' ? children({ close }) : children}
        </div>
      )}
    </div>
  )
}

export function DropdownItem({ icon: Icon, onSelect, danger, selected, role = 'menuitem', className, children, ...props }) {
  return (
    <button
      type="button"
      role={role}
      aria-selected={role === 'option' ? Boolean(selected) : undefined}
      tabIndex={-1}
      onClick={onSelect}
      className={cn(
        'flex w-full items-center gap-3 rounded-[0.6rem] px-3 py-2.5 text-left text-sm font-medium transition-colors',
        'focus:bg-surface-2 focus:outline-none hover:bg-surface-2',
        danger ? 'text-danger' : 'text-fg',
        className,
      )}
      {...props}
    >
      {Icon && <Icon className={cn('size-4 shrink-0', !danger && 'text-muted')} aria-hidden />}
      <span className="flex-1 truncate">{children}</span>
      {selected && <Check className="size-4 text-link" aria-hidden />}
    </button>
  )
}

export function DropdownLabel({ className, ...props }) {
  return <div className={cn('px-3 pt-2 pb-1 text-xs font-semibold tracking-wide text-subtle uppercase', className)} {...props} />
}

export function DropdownSeparator() {
  return <hr className="my-1.5 border-0 border-t border-line" />
}

/**
 * Select-style dropdown — the template's "Сортування: Нові ▾" / "Період: 30 днів ▾" pills.
 */
export function Select({ label, options, value, onChange, size = 'md', align = 'start', className }) {
  const selected = options.find((o) => o.value === value)

  return (
    <Dropdown
      align={align}
      menuRole="listbox"
      className={className}
      trigger={(props, open) => (
        <button
          type="button"
          {...props}
          className={cn(
            'inline-flex items-center justify-between rounded-control font-medium transition-colors',
            buttonSizes[size],
            buttonVariants.secondary,
          )}
        >
          <span className="truncate">
            {label && <span className="text-muted">{label}: </span>}
            {selected?.label ?? '—'}
          </span>
          <ChevronDown className={cn('size-4 text-muted transition-transform duration-200', open && 'rotate-180')} aria-hidden />
        </button>
      )}
    >
      {({ close }) =>
        options.map((opt) => (
          <DropdownItem
            key={opt.value}
            role="option"
            selected={opt.value === value}
            onSelect={() => {
              onChange(opt.value)
              close()
            }}
          >
            {opt.label}
          </DropdownItem>
        ))
      }
    </Dropdown>
  )
}
