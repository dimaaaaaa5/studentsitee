import { useDeferredValue, useMemo, useState } from 'react'
import { Megaphone, Plus, SlidersHorizontal } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/layout'
import { AnnouncementCard } from '@/components/features/announcements/AnnouncementCard'
import { Button, Card, Checkbox, ChipGroup, EmptyState, Select, SkeletonCard } from '@/components/ui'
import { ResultsSummary } from '@/components/widgets/ResultsSummary'
import { ResultsGrid } from '@/components/widgets/ResultsGrid'
import { SearchField } from '@/components/widgets/SearchField'
import { ANNOUNCEMENT_CATEGORIES, toOptions } from '@/constants/categories'
import { useActivity } from '@/hooks/useActivity'
import { useAsync } from '@/hooks/useAsync'
import { useAuth } from '@/hooks/useAuth'
import { useQueryState, useResetQuery } from '@/hooks/useQueryState'
import { useReturnState } from '@/hooks/useReturnState'
import {
  ANNOUNCEMENT_PERIODS,
  ANNOUNCEMENT_SORTS,
  AUTHOR_TYPES,
  filterAnnouncements,
  getAnnouncements,
} from '@/services/announcementsService'

const CATEGORY_OPTIONS = toOptions(ANNOUNCEMENT_CATEGORIES)
const FILTER_KEYS = ['q', 'category', 'sort', 'period', 'author', 'pinned']

/** Оголошення (slide 3). All filters live in the URL so they survive Back and can be shared. */
export default function AnnouncementsPage() {
  const { user } = useAuth()
  const [q, setQ] = useQueryState('q')
  const [category, setCategory] = useQueryState('category', 'all')
  const [sort, setSort] = useQueryState('sort', 'new')
  const [period, setPeriod] = useQueryState('period', 'all')
  const [authorType, setAuthorType] = useQueryState('author', 'all')
  const [pinned, setPinned] = useQueryState('pinned')
  const resetFilters = useResetQuery(FILTER_KEYS)
  const [showMore, setShowMore] = useState(authorType !== 'all' || pinned === '1')

  const { data, loading } = useAsync(getAnnouncements)
  const deferredQ = useDeferredValue(q)
  const { isViewed } = useActivity()
  const returnState = useReturnState()

  const results = useMemo(
    () => (data ? filterAnnouncements(data, { q: deferredQ, category, sort, period, authorType, pinnedOnly: pinned === '1' }) : []),
    [data, deferredQ, category, sort, period, authorType, pinned],
  )

  const advancedCount = (authorType !== 'all' ? 1 : 0) + (pinned === '1' ? 1 : 0)
  const isFiltered = Boolean(q) || category !== 'all' || period !== 'all' || advancedCount > 0

  return (
    <>
      <PageHeader
        title="Оголошення"
        description="Офіційні новини та можливості Політехніки."
        actions={
          user.isStaff && (
            <Button as={Link} to="/announcements/new" leftIcon={Plus}>
              Додати оголошення
            </Button>
          )
        }
      />

      <div className="flex flex-col gap-3 @3xl:flex-row">
        <SearchField value={q} onChange={setQ} placeholder="Пошук за назвою або ключовим словом…" label="Пошук оголошень" className="flex-1" />
        <div className="flex flex-wrap gap-3">
          <Select label="Сортування" options={ANNOUNCEMENT_SORTS} value={sort} onChange={setSort} />
          <Select label="Період" options={ANNOUNCEMENT_PERIODS} value={period} onChange={setPeriod} />
          <Button
            leftIcon={SlidersHorizontal}
            variant={showMore ? 'primary' : 'secondary'}
            onClick={() => setShowMore((s) => !s)}
            aria-expanded={showMore}
            aria-controls="announcement-filters"
          >
            Фільтри
            {advancedCount > 0 && (
              <span className="flex size-5 items-center justify-center rounded-full bg-white text-xs font-bold text-primary">{advancedCount}</span>
            )}
          </Button>
        </div>
      </div>

      {showMore && (
        <Card id="announcement-filters" padding="sm" className="mt-3 flex flex-col gap-4 animate-fade-up sm:flex-row sm:items-center sm:gap-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
            <span className="text-sm font-medium text-muted">Автор:</span>
            <ChipGroup label="Тип автора" options={AUTHOR_TYPES} value={authorType} onChange={setAuthorType} />
          </div>
          <Checkbox label="Лише закріплені" checked={pinned === '1'} onChange={(v) => setPinned(v ? '1' : '')} />
        </Card>
      )}

      <ChipGroup label="Категорії" options={CATEGORY_OPTIONS} value={category} onChange={setCategory} className="mt-4" />

      <div className="mt-3 mb-4">
        {!loading && <ResultsSummary count={results.length} forms={['оголошення', 'оголошення', 'оголошень']} filtered={isFiltered} onReset={resetFilters} />}
      </div>

      <ResultsGrid
        loading={loading}
        items={results}
        skeleton={<SkeletonCard />}
        empty={
          <EmptyState
            icon={Megaphone}
            title="Нічого не знайдено"
            description="Спробуйте змінити запит, категорію або період."
            action={
              <Button variant="secondary" onClick={resetFilters}>
                Скинути фільтри
              </Button>
            }
          />
        }
        renderItem={(a) => <AnnouncementCard announcement={a} views={a.views + (isViewed(a.id) ? 1 : 0)} linkState={returnState} />}
      />
    </>
  )
}
