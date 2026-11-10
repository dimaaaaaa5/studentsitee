import { useDeferredValue, useMemo, useState } from 'react'
import { Plus, SlidersHorizontal, Store } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/layout'
import { ListingCard } from '@/components/features/market/ListingCard'
import { Button, Card, ChipGroup, EmptyState, Input, Select, SkeletonCard } from '@/components/ui'
import { ResultsSummary } from '@/components/widgets/ResultsSummary'
import { ResultsGrid } from '@/components/widgets/ResultsGrid'
import { SearchField } from '@/components/widgets/SearchField'
import { CONDITIONS, MARKET_CATEGORIES, toOptions } from '@/constants/categories'
import { useActivity } from '@/hooks/useActivity'
import { useAsync } from '@/hooks/useAsync'
import { useAuth } from '@/hooks/useAuth'
import { useQueryState, useResetQuery } from '@/hooks/useQueryState'
import { useReturnState } from '@/hooks/useReturnState'
import { useStore } from '@/hooks/useStore'
import { filterListings, getListings, MARKET_SORTS, marketStore } from '@/services/marketService'

const CATEGORY_OPTIONS = toOptions(MARKET_CATEGORIES)
const CONDITION_OPTIONS = toOptions(CONDITIONS, 'Будь-який')
const FILTER_KEYS = ['q', 'category', 'condition', 'min', 'max', 'sort', 'scope']

/** Ринок: student marketplace. */
export default function MarketPage() {
  const [q, setQ] = useQueryState('q')
  const [category, setCategory] = useQueryState('category', 'all')
  const [condition, setCondition] = useQueryState('condition', 'all')
  const [minPrice, setMinPrice] = useQueryState('min')
  const [maxPrice, setMaxPrice] = useQueryState('max')
  const [sort, setSort] = useQueryState('sort', 'new')
  const [scope, setScope] = useQueryState('scope', 'all')
  const resetFilters = useResetQuery(FILTER_KEYS)
  const [showMore, setShowMore] = useState(Boolean(minPrice || maxPrice) || condition !== 'all')

  const { data, loading } = useAsync(getListings)
  const storeListings = useStore(marketStore)
  const { user } = useAuth()
  const myCount = storeListings.filter((l) => l.ownerId === user.id).length
  const { favoriteListings } = useActivity()
  const deferredQ = useDeferredValue(q)
  const returnState = useReturnState()

  const all = useMemo(() => (data ? [...storeListings, ...data.filter((l) => !l.ownerId)] : []), [data, storeListings])
  const results = useMemo(
    () => filterListings(all, { q: deferredQ, category, condition, minPrice, maxPrice, sort, scope, favoriteIds: favoriteListings, userId: user.id }),
    [all, deferredQ, category, condition, minPrice, maxPrice, sort, scope, favoriteListings, user.id],
  )

  const scopeOptions = [
    { value: 'all', label: 'Усі оголошення' },
    { value: 'favorites', label: `Обране · ${favoriteListings.length}` },
    { value: 'mine', label: `Мої · ${myCount}` },
  ]
  const advancedCount = (condition !== 'all' ? 1 : 0) + (minPrice || maxPrice ? 1 : 0)
  const isFiltered = Boolean(q) || category !== 'all' || scope !== 'all' || advancedCount > 0
  const priceError = minPrice && maxPrice && Number(minPrice) > Number(maxPrice) ? 'Мінімальна ціна більша за максимальну' : undefined

  return (
    <>
      <PageHeader
        title="Ринок"
        description="Купівля, продаж і послуги між студентами Політехніки."
        actions={
          <Button as={Link} to="/market/new" leftIcon={Plus}>
            Додати оголошення
          </Button>
        }
      />

      <div className="flex flex-col gap-3 @3xl:flex-row">
        <SearchField value={q} onChange={setQ} placeholder="Що шукаєте? Наприклад, «калькулятор»" label="Пошук на ринку" className="flex-1" />
        <div className="flex flex-wrap gap-3">
          <Select label="Сортування" options={MARKET_SORTS} value={sort} onChange={setSort} />
          <Button
            leftIcon={SlidersHorizontal}
            variant={showMore ? 'primary' : 'secondary'}
            onClick={() => setShowMore((s) => !s)}
            aria-expanded={showMore}
            aria-controls="market-filters"
          >
            Фільтри
            {advancedCount > 0 && <span className="flex size-5 items-center justify-center rounded-full bg-white text-xs font-bold text-primary">{advancedCount}</span>}
          </Button>
        </div>
      </div>

      {showMore && (
        <Card id="market-filters" padding="sm" className="mt-3 flex flex-col gap-4 animate-fade-up @2xl:flex-row @2xl:items-start">
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium">Стан</span>
            <Select options={CONDITION_OPTIONS} value={condition} onChange={setCondition} />
          </div>
          <fieldset className="flex flex-col gap-1.5">
            <legend className="mb-1.5 text-sm font-medium">Ціна, ₴</legend>
            <div className="flex items-start gap-2">
              <Input type="number" min="0" inputMode="numeric" placeholder="від" aria-label="Мінімальна ціна" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} className="w-28" />
              <span className="pt-2.5 text-muted">—</span>
              <Input type="number" min="0" inputMode="numeric" placeholder="до" aria-label="Максимальна ціна" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} className="w-28" />
            </div>
            {priceError && <p className="text-meta text-danger">{priceError}</p>}
          </fieldset>
        </Card>
      )}

      <div className="mt-4 flex flex-col gap-3">
        <ChipGroup label="Категорії" options={CATEGORY_OPTIONS} value={category} onChange={setCategory} />
        <ChipGroup label="Показати" options={scopeOptions} value={scope} onChange={setScope} />
      </div>

      <div className="mt-3 mb-4">
        {!loading && <ResultsSummary count={results.length} forms={['оголошення', 'оголошення', 'оголошень']} filtered={isFiltered} onReset={resetFilters} />}
      </div>

      <ResultsGrid
        loading={loading}
        items={results}
        gridClassName="grid-cols-1 gap-4 min-[420px]:grid-cols-2 @3xl:grid-cols-3 @5xl:grid-cols-4"
        skeleton={<SkeletonCard />}
        skeletonCount={8}
        empty={
        <EmptyState
          icon={Store}
          title={scope === 'mine' ? 'У вас ще немає оголошень' : scope === 'favorites' ? 'В обраному порожньо' : 'Нічого не знайдено'}
          description={scope === 'favorites' ? 'Натисніть на сердечко на картці, щоб зберегти оголошення.' : 'Змініть запит або фільтри — або розмістіть власне оголошення.'}
          action={
            <div className="flex flex-wrap justify-center gap-2">
              {isFiltered && (
                <Button variant="secondary" onClick={resetFilters}>
                  Скинути фільтри
                </Button>
              )}
              <Button as={Link} to="/market/new" leftIcon={Plus}>
                Додати оголошення
              </Button>
            </div>
          }
        />
        }
        renderItem={(l) => (
        <ListingCard listing={l} linkState={returnState} />
        )}
      />
    </>
  )
}
