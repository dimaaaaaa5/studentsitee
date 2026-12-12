/* oxlint-disable jsx-a11y/click-events-have-key-events, jsx-a11y/interactive-supports-focus -- combobox pattern: focus stays in the input, options are navigated via aria-activedescendant */
import { useDeferredValue, useEffect, useId, useMemo, useRef, useState } from 'react'
import { ArrowRight, BookOpen, CalendarDays, FolderKanban, Megaphone, Search, Users, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { MAIN_NAV } from '@/constants/navigation'
import { useAsync } from '@/hooks/useAsync'
import { useClickOutside } from '@/hooks/useClickOutside'
import { useOpenItem } from '@/hooks/useOpenItem'
import { searchContent } from '@/services/contentService'
import { cn } from '@/utils/cn'

const TYPE_ICONS = { announcement: Megaphone, event: CalendarDays, community: Users, project: FolderKanban, resource: BookOpen }

/**
 * Header search (combobox). Searches announcements, events, communities, projects and
 * sections. Arrow keys + Enter to pick, Esc to close, Ctrl/⌘+K to focus.
 * Choosing a result opens its page (or the preview dialog for events); a section navigates to it.
 */
export function GlobalSearch({ autoFocus = false, onDone, className }) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const deferred = useDeferredValue(query)
  const rootRef = useRef(null)
  const inputRef = useRef(null)
  const listId = useId()
  const navigate = useNavigate()
  const openItem = useOpenItem()
  // Результати з бази; поки нові вантажаться, лишаються попередні.
  const { data: found } = useAsync(() => searchContent(deferred), deferred)
  const [lastFound, setLastFound] = useState([])
  if (found && found !== lastFound) setLastFound(found)
  const results = useMemo(() => (deferred.trim().length >= 2 ? (found ?? lastFound) : []), [deferred, found, lastFound])

  const { groups, flat } = useMemo(() => {
    const q = deferred.trim().toLowerCase()
    const sections =
      q.length >= 2
        ? MAIN_NAV.filter((n) => n.label.toLowerCase().includes(q)).map((n) => ({ id: n.to, title: n.label, icon: n.icon, to: n.to }))
        : []
    const raw = [...(sections.length ? [{ type: 'section', label: 'Розділи', items: sections }] : []), ...results]
    // Give every result a global index for keyboard navigation.
    const all = raw.map((g, gi) => {
      const start = raw.slice(0, gi).reduce((n, x) => n + x.items.length, 0)
      return { ...g, items: g.items.map((item, j) => ({ ...item, type: g.type, index: start + j })) }
    })
    return { groups: all, flat: all.flatMap((g) => g.items) }
  }, [deferred, results])

  useClickOutside(rootRef, () => setOpen(false), open)

  // Ctrl/⌘+K focuses the search
  useEffect(() => {
    if (autoFocus) return
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [autoFocus])

  const select = (item) => {
    if (item.type === 'section') navigate(item.to)
    else openItem(item.type, item.id)
    setQuery('')
    setOpen(false)
    inputRef.current?.blur()
    onDone?.()
  }

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setOpen(true)
      setActive((i) => Math.min(i + 1, flat.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter' && flat[active]) {
      e.preventDefault()
      select(flat[active])
    } else if (e.key === 'Escape') {
      if (query) setQuery('')
      else {
        setOpen(false)
        inputRef.current?.blur()
      }
    }
  }

  const showPanel = open && query.trim().length >= 2

  return (
    <div ref={rootRef} className={cn('relative', className)}>
      <div className="relative flex items-center">
        <Search className="pointer-events-none absolute left-3.5 size-[1.1rem] text-subtle" aria-hidden />
        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-expanded={showPanel}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={showPanel && flat[active] ? `${listId}-${active}` : undefined}
          aria-label="Пошук по LP Community"
          placeholder="Пошук оголошень, подій, спільнот…"
          autoFocus={autoFocus}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setActive(0)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          className={cn(
            'h-11 w-full rounded-control border border-line bg-field pr-16 pl-10 text-[0.9375rem] text-fg placeholder:text-subtle',
            'transition-[border-color,box-shadow] hover:border-line-strong focus:border-primary focus:ring-4 focus:ring-primary/20 focus:outline-none',
            '[&::-webkit-search-cancel-button]:hidden',
          )}
        />
        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery('')
              inputRef.current?.focus()
            }}
            aria-label="Очистити пошук"
            className="absolute right-2.5 flex size-7 items-center justify-center rounded-md text-subtle hover:bg-surface-2 hover:text-fg"
          >
            <X className="size-4" aria-hidden />
          </button>
        ) : (
          !autoFocus && (
            <kbd className="pointer-events-none absolute right-3 hidden rounded-md border border-line px-1.5 py-0.5 font-sans text-[0.6875rem] text-subtle xl:block">
              Ctrl K
            </kbd>
          )
        )}
      </div>

      {showPanel && (
        <div
          id={listId}
          role="listbox"
          aria-label="Результати пошуку"
          className={cn(
            'z-40 mt-2 max-h-[min(28rem,70vh)] overflow-y-auto rounded-card border border-line bg-surface p-1.5 shadow-pop animate-scale-in',
            !autoFocus && 'absolute inset-x-0 top-full',
          )}
        >
          {flat.length === 0 ? (
            <p className="px-3 py-6 text-center text-sm text-muted">
              Нічого не знайдено за запитом «{query.trim()}»
            </p>
          ) : (
            groups.map((group) => (
              <div key={group.type} role="group" aria-label={group.label} className="py-1">
                <p className="px-3 pt-1 pb-1.5 text-xs font-semibold tracking-wide text-subtle uppercase">{group.label}</p>
                {group.items.map((item) => {
                  const i = item.index
                  const Icon = item.icon ?? TYPE_ICONS[group.type]
                  return (
                    <div
                      key={item.id}
                      id={`${listId}-${i}`}
                      role="option"
                      aria-selected={i === active}
                      onMouseEnter={() => setActive(i)}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => select(item)}
                      className={cn(
                        'flex cursor-pointer items-center gap-3 rounded-[0.6rem] px-3 py-2.5 transition-colors',
                        i === active && 'bg-surface-2',
                      )}
                    >
                      <Icon className="size-4 shrink-0 text-muted" aria-hidden />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">{item.title}</span>
                        {item.meta && <span className="block truncate text-xs text-subtle">{item.meta}</span>}
                      </span>
                      {i === active && <ArrowRight className="size-4 shrink-0 text-link" aria-hidden />}
                    </div>
                  )
                })}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
