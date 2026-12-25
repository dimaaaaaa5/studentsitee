import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { BookOpen, Check, ChevronDown, Lock, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/layout'
import { ResourceCard } from '@/components/features/study/ResourceCard'
import { Button, Chip, ChipGroup, EmptyState, Select, Skeleton } from '@/components/ui'
import { ResultsSummary } from '@/components/widgets/ResultsSummary'
import { ResultsGrid } from '@/components/widgets/ResultsGrid'
import { SearchField } from '@/components/widgets/SearchField'
import { RESOURCE_TYPES, SUBJECTS } from '@/constants/categories'
import { useActivity } from '@/hooks/useActivity'
import { useAsync } from '@/hooks/useAsync'
import { useQueryState, useResetQuery } from '@/hooks/useQueryState'
import { useReturnState } from '@/hooks/useReturnState'
import { COURSE_OPTIONS, filterResources, getResources, RESOURCE_SORTS } from '@/services/resourcesService'
import { cn } from '@/utils/cn'

const SUBJECT_ENTRIES = Object.entries(SUBJECTS)
const FILTER_KEYS = ['q', 'type', 'subject', 'course', 'sort', 'saved', 'mine']

function SubjectMultiSelect({ selectedSubjects, onChange }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const isAll = selectedSubjects.length === 0

  const toggleSubject = (key) => {
    if (selectedSubjects.includes(key)) {
      onChange(selectedSubjects.filter((s) => s !== key))
    } else {
      onChange([...selectedSubjects, key])
    }
  }

  const labelText = isAll
    ? 'Усі предмети'
    : selectedSubjects.length === 1
      ? SUBJECTS[selectedSubjects[0]]?.label ?? SUBJECTS[selectedSubjects[0]] ?? selectedSubjects[0]
      : `${selectedSubjects.length} обрано`

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex h-11 w-full items-center justify-between gap-2 rounded-control border border-border bg-surface px-3.5 text-sm font-medium text-ink transition hover:border-border-strong @2xl:w-auto @2xl:min-w-[190px]"
        aria-expanded={open}
        aria-haspopup="listbox"
      >
        <span className="truncate">
          <span className="text-muted">Предмет: </span>
          <span className="font-semibold">{labelText}</span>
        </span>
        <ChevronDown className={cn('size-4 shrink-0 text-muted transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <div
          role="listbox"
          aria-multiselectable="true"
          className="absolute right-0 z-30 mt-2 max-h-72 w-60 overflow-y-auto rounded-card border border-border bg-surface p-1.5 shadow-xl"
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
            <span>Усі предмети</span>
          </button>

          <div className="my-1 h-px bg-border" />

          {SUBJECT_ENTRIES.map(([key, s]) => {
            const checked = selectedSubjects.includes(key)
            const label = typeof s === 'string' ? s : s.label
            return (
              <button
                key={key}
                type="button"
                onClick={() => toggleSubject(key)}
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
                <span className="truncate">{label}</span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

/** Навчання та бібліотека: notes, textbooks, methodicals and programming resources. */
export default function StudyPage() {
  const [q, setQ] = useQueryState('q')
  const [type, setType] = useQueryState('type', 'all')
  const [subject, setSubject] = useQueryState('subject', 'all')
  const [course, setCourse] = useQueryState('course', 'all')
  const [sort, setSort] = useQueryState('sort', 'popular')
  const [saved, setSaved] = useQueryState('saved')
  const [mine, setMine] = useQueryState('mine')
  const resetFilters = useResetQuery(FILTER_KEYS)

  const { data, loading } = useAsync(getResources)
  const { savedResources } = useActivity()
  const deferredQ = useDeferredValue(q)
  const returnState = useReturnState()

  const selectedSubjects = useMemo(() => {
    if (!subject || subject === 'all') return []
    return subject.split(',').filter((k) => SUBJECTS[k])
  }, [subject])

  const handleSubjectsChange = (next) => {
    setSubject(next.length === 0 ? 'all' : next.join(','))
  }

  // «Мої матеріали» — лише особисті (видимі тільки мені).
  const visible = useMemo(() => (data ? (mine === '1' ? data.filter((r) => r.visibility === 'private') : data) : null), [data, mine])
  const myCount = data ? data.filter((r) => r.visibility === 'private').length : 0

  const results = useMemo(() => {
    if (!visible) return []
    const base = filterResources(visible, {
      q: deferredQ,
      type,
      subject: 'all',
      course,
      sort,
      onlySaved: saved === '1',
      savedIds: savedResources,
    })
    if (selectedSubjects.length === 0) return base
    return base.filter((r) => selectedSubjects.includes(r.subject))
  }, [visible, deferredQ, type, selectedSubjects, course, sort, saved, savedResources])

  // Type chips with counts (counted before the type filter so they stay informative).
  const typeOptions = useMemo(() => {
    const raw = visible ? filterResources(visible, { q: deferredQ, subject: 'all', course, onlySaved: saved === '1', savedIds: savedResources }) : []
    const base = selectedSubjects.length === 0 ? raw : raw.filter((r) => selectedSubjects.includes(r.subject))
    return [
      { value: 'all', label: `Усі · ${base.length}` },
      ...Object.entries(RESOURCE_TYPES).map(([value, t]) => ({ value, label: `${t.label} · ${base.filter((r) => r.type === value).length}` })),
    ]
  }, [visible, deferredQ, selectedSubjects, course, saved, savedResources])

  const isFiltered = Boolean(q) || type !== 'all' || selectedSubjects.length > 0 || course !== 'all' || saved === '1' || mine === '1'

  return (
    <>
      <PageHeader
        title="Навчання"
        description="Конспекти, підручники бібліотеки, методички та ресурси з програмування."
        actions={
          <Button as={Link} to="/study/new" leftIcon={Plus}>
            Додати матеріал
          </Button>
        }
      />

      <div className="flex flex-col gap-3 @4xl:flex-row">
        <SearchField value={q} onChange={setQ} placeholder="Пошук за назвою, автором або темою…" label="Пошук матеріалів" className="flex-1" />
        <div className="flex flex-wrap gap-3">
          <SubjectMultiSelect selectedSubjects={selectedSubjects} onChange={handleSubjectsChange} />
          <Select options={COURSE_OPTIONS} value={course} onChange={setCourse} />
          <Select label="Сортування" options={RESOURCE_SORTS} value={sort} onChange={setSort} align="end" />
          <Chip active={saved === '1'} onClick={() => setSaved(saved === '1' ? '' : '1')} className="h-11 rounded-control px-4">
            Збережені
            <span className="rounded-full bg-black/15 px-1.5 text-xs font-bold">{savedResources.length}</span>
          </Chip>
          <Chip active={mine === '1'} onClick={() => setMine(mine === '1' ? '' : '1')} className="h-11 rounded-control px-4">
            <Lock className="size-3.5" aria-hidden />
            Мої матеріали
            <span className="rounded-full bg-black/15 px-1.5 text-xs font-bold">{myCount}</span>
          </Chip>
        </div>
      </div>

      <ChipGroup label="Тип матеріалу" options={typeOptions} value={type} onChange={setType} className="mt-4" />

      <div className="mt-3 mb-4">
        {!loading && <ResultsSummary count={results.length} forms={['матеріал', 'матеріали', 'матеріалів']} filtered={isFiltered} onReset={resetFilters} />}
      </div>

      <ResultsGrid
        loading={loading}
        items={results}
        gridClassName="gap-5 @2xl:grid-cols-2 @5xl:grid-cols-3"
        skeleton={<Skeleton className="h-48 rounded-card" />}
        skeletonCount={6}
        empty={
          <EmptyState
            icon={BookOpen}
            title={mine === '1' && !q ? 'Особистих матеріалів поки немає' : saved === '1' && !q ? 'Збережених матеріалів поки немає' : 'Нічого не знайдено'}
            description="Змініть запит або фільтри. Щоб зберегти матеріал, натисніть на закладку на картці."
            action={
              <Button variant="secondary" onClick={resetFilters}>
                Скинути фільтри
              </Button>
            }
          />
        }
        renderItem={(r) => <ResourceCard resource={r} linkState={returnState} />}
      />
    </>
  )
}