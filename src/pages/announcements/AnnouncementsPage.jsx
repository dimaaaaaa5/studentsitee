import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import { Megaphone, Plus, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/layout'
import { AnnouncementCard } from '@/components/features/announcements/AnnouncementCard'
import { Button, Card, EmptyState, SkeletonCard } from '@/components/ui'
import { ResultsSummary } from '@/components/widgets/ResultsSummary'
import { ResultsGrid } from '@/components/widgets/ResultsGrid'
import { SearchField } from '@/components/widgets/SearchField'
import { useActivity } from '@/hooks/useActivity'
import { useAsync } from '@/hooks/useAsync'
import { useAuth } from '@/hooks/useAuth'
import { useQueryState, useResetQuery } from '@/hooks/useQueryState'
import { useReturnState } from '@/hooks/useReturnState'
import {
  filterAnnouncements,
  getAnnouncements,
} from '@/services/announcementsService'
import { getRatingsMap, sortByRating } from '@/services/ratingsService'

const FILTER_KEYS = ['q']

/** Оголошення (slide 3). All filters live in the URL so they survive Back and can be shared. */
export default function AnnouncementsPage() {
  const { user } = useAuth()
  const [q, setQ] = useQueryState('q')
  const resetFilters = useResetQuery(FILTER_KEYS)
  const [ratingsMap, setRatingsMap] = useState({})

  const { data, loading } = useAsync(getAnnouncements)
  const deferredQ = useDeferredValue(q)
  const { isViewed } = useActivity()
  const returnState = useReturnState()

  useEffect(() => {
    let active = true
    getRatingsMap('announcement').then((map) => {
      if (active) setRatingsMap(map)
    })
    return () => {
      active = false
    }
  }, [])

  const results = useMemo(() => {
    if (!data) return []
    const filtered = filterAnnouncements(data, {
      q: deferredQ,
      category: 'all',
      sort: 'new',
      period: 'all',
      authorType: 'all',
      pinnedOnly: false,
    })
    return sortByRating(filtered, ratingsMap)
  }, [data, deferredQ, ratingsMap])

  const isFiltered = Boolean(q)

  return (
    <>
      <PageHeader
        title="Оголошення"
        description="Новини та можливості для студентів."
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
      </div>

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
        renderItem={(a) => {
          const stat = ratingsMap[String(a.id)]
          return (
            <div className="relative h-full">
              <AnnouncementCard announcement={a} views={a.views + (isViewed(a.id) ? 1 : 0)} linkState={returnState} />
              {stat && (
                <div className="pointer-events-none absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-slate-950/75 px-2.5 py-1 text-xs font-bold text-amber-400 backdrop-blur-sm">
                  <Star className="size-3.5 fill-amber-400 text-amber-400" />
                  <span>{stat.avg.toFixed(1)}</span>
                  <span className="text-slate-300 font-medium">({stat.count})</span>
                </div>
              )}
            </div>
          )
        }}
      />
    </>
  )
}