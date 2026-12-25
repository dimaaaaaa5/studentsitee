import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import { FolderKanban, Plus, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/layout'
import { ProjectCard } from '@/components/features/projects/ProjectCard'
import { Button, Chip, ChipGroup, EmptyState, Select, SkeletonCard } from '@/components/ui'
import { ResultsSummary } from '@/components/widgets/ResultsSummary'
import { ResultsGrid } from '@/components/widgets/ResultsGrid'
import { SearchField } from '@/components/widgets/SearchField'
import { toOptions } from '@/constants/categories'
import { PROJECT_STATUS } from '@/constants/projects'
import { useActivity } from '@/hooks/useActivity'
import { useAsync } from '@/hooks/useAsync'
import { useAuth } from '@/hooks/useAuth'
import { useQueryState, useResetQuery } from '@/hooks/useQueryState'
import { useReturnState } from '@/hooks/useReturnState'
import { useStore } from '@/hooks/useStore'
import { filterProjects, getAllSkills, getProjects, PROJECT_SORTS, projectsStore } from '@/services/projectsService'
import { getRatingsMap, sortByRating } from '@/services/ratingsService'

const STATUS_OPTIONS = toOptions(PROJECT_STATUS)
const FILTER_KEYS = ['q', 'status', 'skill', 'sort', 'mine']
const SORT_OPTIONS = [
  { value: 'rating', label: 'За рейтингом' },
  ...PROJECT_SORTS.filter((o) => o.value !== 'rating'),
]

export default function ProjectsPage() {
  const [q, setQ] = useQueryState('q')
  const [status, setStatus] = useQueryState('status', 'all')
  const [skill, setSkill] = useQueryState('skill', 'all')
  const [sort, setSort] = useQueryState('sort', 'rating')
  const [mine, setMine] = useQueryState('mine')
  const resetFilters = useResetQuery(FILTER_KEYS)
  const [ratingsMap, setRatingsMap] = useState({})

  const { data, loading } = useAsync(getProjects)
  const storeProjects = useStore(projectsStore) // live: projects created in this browser
  const { user } = useAuth()
  const { joinedProjects } = useActivity()
  const deferredQ = useDeferredValue(q)
  const returnState = useReturnState()

  useEffect(() => {
    let active = true
    getRatingsMap('project').then((map) => {
      if (active) setRatingsMap(map)
    })
    return () => {
      active = false
    }
  }, [])

  const all = useMemo(() => (data ? [...storeProjects, ...data.filter((p) => !p.ownerId)] : []), [data, storeProjects])
  const skillOptions = useMemo(() => [{ value: 'all', label: 'Усі' }, ...getAllSkills(all).map((s) => ({ value: s, label: s }))], [all])
  const results = useMemo(() => {
    const baseSort = sort === 'rating' ? 'updated' : sort
    const filtered = filterProjects(all, {
      q: deferredQ,
      status,
      skill,
      sort: baseSort,
      onlyMine: mine === '1',
      memberIds: joinedProjects,
      userId: user.id,
    })
    return sort === 'rating' ? sortByRating(filtered, ratingsMap) : filtered
  }, [all, deferredQ, status, skill, sort, mine, joinedProjects, user.id, ratingsMap])
  const myCount = storeProjects.filter((p) => p.ownerId === user.id).length + joinedProjects.length
  const isFiltered = Boolean(q) || status !== 'all' || skill !== 'all' || mine === '1'

  return (
    <>
      <PageHeader
        title="Проєкти"
        description="IT-проєкти та стажування: знайди команду або збери свою."
        actions={
          <Button as={Link} to="/projects/new" leftIcon={Plus}>
            Створити проєкт
          </Button>
        }
      />

      <div className="flex flex-col gap-3 @3xl:flex-row">
        <SearchField value={q} onChange={setQ} placeholder="Пошук за назвою, навичкою або роллю…" label="Пошук проєктів" className="flex-1" />
        <div className="flex flex-wrap gap-3">
          <Select label="Навичка" options={skillOptions} value={skill} onChange={setSkill} className="[&_[role=listbox]]:max-h-72 [&_[role=listbox]]:overflow-y-auto" />
          <Select label="Сортування" options={SORT_OPTIONS} value={sort} onChange={setSort} align="end" />
          <Chip active={mine === '1'} onClick={() => setMine(mine === '1' ? '' : '1')} className="h-11 rounded-control px-4">
            Мої проєкти
            <span className="rounded-full bg-black/15 px-1.5 text-xs font-bold">{myCount}</span>
          </Chip>
        </div>
      </div>

      <ChipGroup label="Статус" options={STATUS_OPTIONS} value={status} onChange={setStatus} className="mt-4" />

      <div className="mt-3 mb-4">
        {!loading && <ResultsSummary count={results.length} forms={['проєкт', 'проєкти', 'проєктів']} filtered={isFiltered} onReset={resetFilters} />}
      </div>

      <ResultsGrid
        loading={loading}
        items={results}
        gridClassName="gap-5 @2xl:grid-cols-2 @5xl:grid-cols-3"
        skeleton={<SkeletonCard className="[&>div:first-child]:h-2" />}
        skeletonCount={6}
        empty={
          <EmptyState
            icon={FolderKanban}
            title="Проєктів не знайдено"
            description="Змініть фільтри — або створіть власний проєкт і знайдіть команду."
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <Button variant="secondary" onClick={resetFilters}>
                  Скинути фільтри
                </Button>
                <Button as={Link} to="/projects/new" leftIcon={Plus}>
                  Створити проєкт
                </Button>
              </div>
            }
          />
        }
        renderItem={(p) => {
          const stat = ratingsMap[String(p.id)]
          return (
            <div className="relative h-full">
              <ProjectCard project={p} isMember={joinedProjects.includes(p.id)} linkState={returnState} />
              {stat && (
                <div className="pointer-events-none absolute right-3 top-4 inline-flex items-center gap-1 rounded-full bg-slate-950/75 px-2.5 py-1 text-xs font-bold text-amber-400 backdrop-blur-sm">
                  <Star className="size-3.5 fill-amber-400 text-amber-400" />
                  <span>{stat.avg.toFixed(1)}</span>
                  <span className="font-medium text-slate-300">({stat.count})</span>
                </div>
              )}
            </div>
          )
        }}
      />
    </>
  )
}