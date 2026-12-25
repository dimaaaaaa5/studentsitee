import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CalendarX2, Check, ChevronDown, ChevronLeft, ChevronRight, Plus, Star } from 'lucide-react'
import { ContentWithAside } from '@/components/layout'
import { CalendarMonth } from '@/components/features/events/CalendarMonth'
import { CalendarWeek } from '@/components/features/events/CalendarWeek'
import { CreateEventModal } from '@/components/features/events/CreateEventModal'
import { EventCard } from '@/components/features/events/EventCard'
import { Button, Card, Chip, EmptyState, IconButton } from '@/components/ui'
import { AccentListItem } from '@/components/widgets/AccentListItem'
import { SearchField } from '@/components/widgets/SearchField'
import { EVENT_TYPES } from '@/constants/categories'
import { tone } from '@/constants/theme'
import { useActivity } from '@/hooks/useActivity'
import { useAuth } from '@/hooks/useAuth'
import { usePreview } from '@/hooks/usePreview'
import { useQueryState } from '@/hooks/useQueryState'
import { useStore } from '@/hooks/useStore'
import { eventsStore, filterEvents, withSharedEvents } from '@/services/eventsService'
import { getRatingsMap, sortByRating } from '@/services/ratingsService'
import { cn } from '@/utils/cn'
import { nextSearchParams } from '@/utils/searchParams'
import {
  addDays,
  addMonths,
  dayKey,
  formatLongDate,
  formatMonthYear,
  formatShortDate,
  formatTime,
  formatWeekRange,
  parseDayKey,
  startOfDay,
  startOfWeek,
} from '@/utils/date'
import { plural } from '@/utils/format'

const VIEWS = [
  { value: 'month', label: 'Місяць' },
  { value: 'week', label: 'Тиждень' },
  { value: 'day', label: 'День' },
]

const EVENT_TYPE_ENTRIES = Object.entries(EVENT_TYPES)

function TypeMultiSelect({ selectedTypes, onChange }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const isAll = selectedTypes.length === 0

  const toggleType = (key) => {
    if (selectedTypes.includes(key)) {
      onChange(selectedTypes.filter((t) => t !== key))
    } else {
      onChange([...selectedTypes, key])
    }
  }

  const labelText = isAll
    ? 'Усі'
    : selectedTypes.length === 1
      ? EVENT_TYPES[selectedTypes[0]]?.label ?? selectedTypes[0]
      : `${selectedTypes.length} обрано`

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex h-11 w-full items-center justify-between gap-2 rounded-control border border-border bg-surface px-3.5 text-sm font-medium text-ink transition hover:border-border-strong @2xl:w-auto @2xl:min-w-[170px]"
        aria-expanded={open}
        aria-haspopup="listbox"
      >
        <span className="truncate">
          <span className="text-muted">Тип події: </span>
          <span className="font-semibold">{labelText}</span>
        </span>
        <ChevronDown className={cn('size-4 shrink-0 text-muted transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <div
          role="listbox"
          aria-multiselectable="true"
          className="absolute right-0 z-30 mt-2 w-56 rounded-card border border-border bg-surface p-1.5 shadow-xl"
        >
          <button
            type="button"
            onClick={() => onChange([])}
            className={cn(
              'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition hover:bg-surface-hover',
              isAll && 'bg-primary/10 font-semibold text-ink',
            )}
          >
            <span
              className={cn(
                'flex size-4 shrink-0 items-center justify-center rounded border',
                isAll ? 'border-primary bg-primary text-white' : 'border-border-strong bg-transparent',
              )}
            >
              {isAll && <Check className="size-3 stroke-[3]" />}
            </span>
            <span>Усі</span>
          </button>

          <div className="my-1 h-px bg-border" />

          {EVENT_TYPE_ENTRIES.map(([key, t]) => {
            const checked = selectedTypes.includes(key)
            return (
              <button
                key={key}
                type="button"
                onClick={() => toggleType(key)}
                className={cn(
                  'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition hover:bg-surface-hover',
                  checked && 'bg-primary/10 font-medium text-ink',
                )}
              >
                <span
                  className={cn(
                    'flex size-4 shrink-0 items-center justify-center rounded border',
                    checked ? 'border-primary bg-primary text-white' : 'border-border-strong bg-transparent',
                  )}
                >
                  {checked && <Check className="size-3 stroke-[3]" />}
                </span>
                <span className={cn('size-2 rounded-full', tone(t.tone).bar)} aria-hidden />
                <span>{t.label}</span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

function DayEvents({ events, onOpen, isGoing, ratingsMap = {}, emptyText = 'Подій цього дня немає' }) {
  if (events.length === 0) {
    return (
      <Card padding="none" className="border-dashed">
        <EmptyState compact icon={CalendarX2} title={emptyText} />
      </Card>
    )
  }
  return events.map((e) => {
    const stat = ratingsMap[String(e.id)]
    return (
      <div key={e.id} className="relative h-full">
        <EventCard event={e} going={isGoing(e.id)} onOpen={onOpen} />
        {stat && (
          <div className="pointer-events-none absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-slate-950/75 px-2 py-0.5 text-[11px] font-bold text-amber-400 backdrop-blur-sm">
            <Star className="size-3 fill-amber-400 text-amber-400" />
            <span>{stat.avg.toFixed(1)}</span>
            <span className="font-medium text-slate-300">({stat.count})</span>
          </div>
        )}
      </div>
    )
  })
}

/** Події (slide 4): month / week / day calendar, filters, selected-day panel, upcoming list. */
export default function EventsPage() {
  const { user } = useAuth()
  const [view, setView] = useQueryState('view', 'month')
  const [dateParam, setDateParam] = useQueryState('date', '')
  const [type, setType] = useQueryState('type', 'all')
  const [q, setQ] = useQueryState('q')
  const [mine, setMine] = useQueryState('mine')
  const [createOpen, setCreateOpen] = useState(false)
  const [ratingsMap, setRatingsMap] = useState({})

  const myEvents = useStore(eventsStore)
  const { goingEvents, isGoing } = useActivity()
  const { openPreview } = usePreview()

  useEffect(() => {
    let active = true
    getRatingsMap('event').then((map) => {
      if (active) setRatingsMap(map)
    })
    return () => {
      active = false
    }
  }, [])

  const selectedTypes = useMemo(() => {
    if (!type || type === 'all') return []
    return type.split(',').filter((k) => EVENT_TYPES[k])
  }, [type])

  const handleTypesChange = (nextTypes) => {
    setType(nextTypes.length === 0 ? 'all' : nextTypes.join(','))
  }

  const [today] = useState(() => startOfDay(new Date()))
  const selected = parseDayKey(dateParam) ?? today
  const select = (d) => setDateParam(dayKey(d) === dayKey(today) ? '' : dayKey(d))

  const filtered = useMemo(() => {
    const base = filterEvents(withSharedEvents(myEvents), {
      q,
      type: 'all',
      onlyGoing: mine === '1',
      goingIds: goingEvents,
      userId: user.id,
    })
    if (selectedTypes.length === 0) return base
    return base.filter((e) => selectedTypes.includes(e.type))
  }, [myEvents, q, selectedTypes, mine, goingEvents, user.id])

  const eventsByDay = useMemo(() => {
    const map = new Map()
    filtered.forEach((e) => {
      const k = dayKey(e.startsAt)
      map.set(k, [...(map.get(k) ?? []), e])
    })
    return map
  }, [filtered])

  const dayEvents = useMemo(
    () => sortByRating(eventsByDay.get(dayKey(selected)) ?? [], ratingsMap),
    [eventsByDay, selected, ratingsMap],
  )
  const upcoming = useMemo(
    () => sortByRating(filtered.filter((e) => new Date(e.startsAt) >= today), ratingsMap).slice(0, 5),
    [filtered, today, ratingsMap],
  )
  const openEvent = (e) => openPreview('event', e.id)
  const [, setParams] = useSearchParams()
  // Jump to the event's day and open it in one URL update (two separate updates would race).
  const selectAndOpen = (e) =>
    setParams(
      nextSearchParams((p) => {
        const key = dayKey(e.startsAt)
        if (key === dayKey(today)) p.delete('date')
        else p.set('date', key)
        p.set('preview', `event:${e.id}`)
      }),
    )

  const step = (dir) => {
    if (view === 'month') select(addMonths(selected, dir))
    else if (view === 'week') select(addDays(selected, dir * 7))
    else select(addDays(selected, dir))
  }

  const title =
    view === 'month' ? formatMonthYear(selected) : view === 'week' ? formatWeekRange(startOfWeek(selected)) : formatLongDate(selected)
  const unit = { month: 'місяць', week: 'тиждень', day: 'день' }[view]

  const aside = (
    <>
      <section aria-labelledby="day-heading" className="flex flex-col gap-3">
        <div>
          <h2 id="day-heading" className="text-heading first-letter:uppercase">
            {formatLongDate(selected)}
          </h2>
          <p className="text-sm text-muted">
            {dayEvents.length} {plural(dayEvents.length, ['подія', 'події', 'подій'])} цього дня
          </p>
        </div>
        <div className="grid grid-cols-1 gap-3 @2xl:grid-cols-2">
          <DayEvents events={dayEvents} onOpen={openEvent} isGoing={isGoing} ratingsMap={ratingsMap} />
        </div>
      </section>
      <Card as="section" aria-label="Найближчі події" className="p-5">
        <h2 className="mb-3 text-heading">Найближчі</h2>
        {upcoming.length === 0 ? (
          <p className="text-sm text-muted">Немає подій за обраними фільтрами.</p>
        ) : (
          <ul className="-mx-2 flex flex-col gap-1">
            {upcoming.map((e) => {
              const stat = ratingsMap[String(e.id)]
              return (
                <AccentListItem
                  key={e.id}
                  tone={EVENT_TYPES[e.type].tone}
                  title={e.title}
                  meta={`${formatShortDate(e.startsAt)}, ${formatTime(e.startsAt)}${stat ? ` · ★ ${stat.avg.toFixed(1)}` : ''}`}
                  onClick={() => selectAndOpen(e)}
                />
              )
            })}
          </ul>
        )}
      </Card>
    </>
  )

  return (
    // The calendar needs width, so the side panel moves beside it only on very wide screens.
    <ContentWithAside aside={aside} breakpoint="2xl">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 @2xl:flex-row">
          <SearchField value={q} onChange={setQ} placeholder="Пошук подій…" label="Пошук подій" className="flex-1" />
          <TypeMultiSelect selectedTypes={selectedTypes} onChange={handleTypesChange} />
          <Chip active={mine === '1'} onClick={() => setMine(mine === '1' ? '' : '1')} className="h-11 rounded-control px-4">
            Мої події
            <span className="rounded-full bg-black/15 px-1.5 text-xs font-bold">{goingEvents.length + myEvents.filter((e) => e.ownerId === user.id).length}</span>
          </Chip>
        </div>

        <Card padding="sm" className="sm:p-5">
          {/* Toolbar */}
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <IconButton icon={ChevronLeft} label={`Попередній ${unit}`} size="sm" onClick={() => step(-1)} />
            <IconButton icon={ChevronRight} label={`Наступний ${unit}`} size="sm" onClick={() => step(1)} />
            <h1 className="mr-auto ml-2 text-xl font-bold first-letter:uppercase sm:text-2xl" aria-live="polite">
              {title}
            </h1>
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="secondary" size="sm" onClick={() => select(today)}>
                Сьогодні
              </Button>
              <div role="group" aria-label="Вигляд календаря" className="flex gap-1">
                {VIEWS.map((v) => (
                  <Button
                    key={v.value}
                    size="sm"
                    variant={view === v.value ? 'primary' : 'secondary'}
                    aria-pressed={view === v.value}
                    onClick={() => setView(v.value)}
                  >
                    {v.label}
                  </Button>
                ))}
              </div>
              <Button size="sm" leftIcon={Plus} onClick={() => setCreateOpen(true)}>
                Подія
              </Button>
            </div>
          </div>

          {view === 'month' && (
            <CalendarMonth month={selected} selected={selected} eventsByDay={eventsByDay} onSelectDay={select} onOpenEvent={openEvent} isGoing={isGoing} />
          )}
          {view === 'week' && (
            <CalendarWeek weekStart={startOfWeek(selected)} selected={selected} eventsByDay={eventsByDay} onSelectDay={select} onOpenEvent={openEvent} isGoing={isGoing} />
          )}
          {view === 'day' && (
            <div className={cn('grid gap-3 @2xl:grid-cols-2')}>
              <DayEvents events={dayEvents} onOpen={openEvent} isGoing={isGoing} ratingsMap={ratingsMap} />
            </div>
          )}

          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2" aria-label="Легенда">
            {Object.entries(EVENT_TYPES).map(([key, t]) => (
              <span key={key} className="flex items-center gap-1.5 text-xs text-muted">
                <span className={cn('size-2.5 rounded-full', tone(t.tone).bar)} aria-hidden />
                {t.label}
              </span>
            ))}
          </div>
        </Card>
      </div>

      <CreateEventModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        defaultDate={selected}
        user={user}
        onCreated={(event) => {
          setCreateOpen(false)
          selectAndOpen(event)
        }}
      />
    </ContentWithAside>
  )
}