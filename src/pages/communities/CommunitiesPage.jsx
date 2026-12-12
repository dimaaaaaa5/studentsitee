import { useDeferredValue, useMemo } from 'react'
import { Plus, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/layout'
import { CommunityCard } from '@/components/features/communities/CommunityCard'
import { Button, Chip, ChipGroup, EmptyState, Select, SkeletonCard } from '@/components/ui'
import { ResultsSummary } from '@/components/widgets/ResultsSummary'
import { ResultsGrid } from '@/components/widgets/ResultsGrid'
import { SearchField } from '@/components/widgets/SearchField'
import { COMMUNITY_CATEGORIES, toOptions } from '@/constants/categories'
import { useActivity } from '@/hooks/useActivity'
import { useAsync } from '@/hooks/useAsync'
import { useQueryState, useResetQuery } from '@/hooks/useQueryState'
import { useReturnState } from '@/hooks/useReturnState'
import { COMMUNITY_SORTS, filterCommunities, getCommunities } from '@/services/communitiesService'

const CATEGORY_OPTIONS = toOptions(COMMUNITY_CATEGORIES)
const FILTER_KEYS = ['q', 'category', 'sort', 'mine']

export default function CommunitiesPage() {
  const [q, setQ] = useQueryState('q')
  const [category, setCategory] = useQueryState('category', 'all')
  const [sort, setSort] = useQueryState('sort', 'popular')
  const [mine, setMine] = useQueryState('mine')
  const resetFilters = useResetQuery(FILTER_KEYS)

  const { data, loading } = useAsync(getCommunities)
  const { joinedCommunities } = useActivity()
  const deferredQ = useDeferredValue(q)
  const returnState = useReturnState()

  const results = useMemo(
    () => (data ? filterCommunities(data, { q: deferredQ, category, sort, onlyJoined: mine === '1', joinedIds: joinedCommunities }) : []),
    [data, deferredQ, category, sort, mine, joinedCommunities],
  )
  const isFiltered = Boolean(q) || category !== 'all' || mine === '1'

  return (
    <>
      <PageHeader
        title="Спільноти"
        description="Однодумці за інтересами — від програмування до футболу."
        actions={
          <Button as={Link} to="/communities/new" leftIcon={Plus}>
            Створити спільноту
          </Button>
        }
      />

      <div className="flex flex-col gap-3 @2xl:flex-row">
        <SearchField value={q} onChange={setQ} placeholder="Пошук спільнот за назвою або темою…" label="Пошук спільнот" className="flex-1" />
        <div className="flex flex-wrap gap-3">
          <Select label="Сортування" options={COMMUNITY_SORTS} value={sort} onChange={setSort} />
          <Chip active={mine === '1'} onClick={() => setMine(mine === '1' ? '' : '1')} className="h-11 rounded-control px-4">
            Мої спільноти
            <span className="rounded-full bg-black/15 px-1.5 text-xs font-bold">{joinedCommunities.length}</span>
          </Chip>
        </div>
      </div>

      <ChipGroup label="Категорії" options={CATEGORY_OPTIONS} value={category} onChange={setCategory} className="mt-4" />

      <div className="mt-3 mb-4">
        {!loading && <ResultsSummary count={results.length} forms={['спільнота', 'спільноти', 'спільнот']} filtered={isFiltered} onReset={resetFilters} />}
      </div>

      <ResultsGrid
        loading={loading}
        items={results}
        gridClassName="gap-5 @2xl:grid-cols-2 @5xl:grid-cols-3"
        skeleton={<SkeletonCard className="[&>div:first-child]:h-2" />}
        skeletonCount={6}
        empty={
        <EmptyState
          icon={Users}
          title={mine === '1' && !q && category === 'all' ? 'Ви ще не приєдналися до жодної спільноти' : 'Спільнот не знайдено'}
          description="Змініть запит або категорію, щоб побачити більше спільнот."
          action={
            <Button variant="secondary" onClick={resetFilters}>
              Показати всі спільноти
            </Button>
          }
        />
        }
        renderItem={(c) => (
        <CommunityCard community={c} linkState={returnState} />
        )}
      />
    </>
  )
}
