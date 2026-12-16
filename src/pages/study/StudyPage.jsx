import { useDeferredValue, useMemo } from 'react'
import { BookOpen, Lock, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/layout'
import { ResourceCard } from '@/components/features/study/ResourceCard'
import { Button, Chip, ChipGroup, EmptyState, Select, Skeleton } from '@/components/ui'
import { ResultsSummary } from '@/components/widgets/ResultsSummary'
import { ResultsGrid } from '@/components/widgets/ResultsGrid'
import { SearchField } from '@/components/widgets/SearchField'
import { RESOURCE_TYPES, SUBJECTS, toOptions } from '@/constants/categories'
import { useActivity } from '@/hooks/useActivity'
import { useAsync } from '@/hooks/useAsync'
import { useQueryState, useResetQuery } from '@/hooks/useQueryState'
import { useReturnState } from '@/hooks/useReturnState'
import { COURSE_OPTIONS, filterResources, getResources, RESOURCE_SORTS } from '@/services/resourcesService'

const SUBJECT_OPTIONS = toOptions(SUBJECTS, 'Усі предмети')
const FILTER_KEYS = ['q', 'type', 'subject', 'course', 'sort', 'saved', 'mine']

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

  // «Мої матеріали» — лише особисті (видимі тільки мені).
  const visible = useMemo(() => (data ? (mine === '1' ? data.filter((r) => r.visibility === 'private') : data) : null), [data, mine])
  const myCount = data ? data.filter((r) => r.visibility === 'private').length : 0

  const results = useMemo(
    () => (visible ? filterResources(visible, { q: deferredQ, type, subject, course, sort, onlySaved: saved === '1', savedIds: savedResources }) : []),
    [visible, deferredQ, type, subject, course, sort, saved, savedResources],
  )

  // Type chips with counts (counted before the type filter so they stay informative).
  const typeOptions = useMemo(() => {
    const base = visible ? filterResources(visible, { q: deferredQ, subject, course, onlySaved: saved === '1', savedIds: savedResources }) : []
    return [
      { value: 'all', label: `Усі · ${base.length}` },
      ...Object.entries(RESOURCE_TYPES).map(([value, t]) => ({ value, label: `${t.label} · ${base.filter((r) => r.type === value).length}` })),
    ]
  }, [visible, deferredQ, subject, course, saved, savedResources])

  const isFiltered = Boolean(q) || type !== 'all' || subject !== 'all' || course !== 'all' || saved === '1' || mine === '1'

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
          <Select label="Предмет" options={SUBJECT_OPTIONS} value={subject} onChange={setSubject} />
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
        renderItem={(r) => (
        <ResourceCard resource={r} linkState={returnState} />
        )}
      />
    </>
  )
}
