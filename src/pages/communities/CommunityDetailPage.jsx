import { useMemo } from 'react'
import { CalendarClock, CalendarDays, Lock, MapPin, MessageSquareText, Send, Sparkles, Users } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { BackLink, ContentWithAside } from '@/components/layout'
import { JoinButton } from '@/components/features/communities/JoinButton'
import { PostCard } from '@/components/features/communities/PostCard'
import { PostComposer } from '@/components/features/communities/PostComposer'
import { Avatar, Badge, Button, Card, EmptyState, Skeleton } from '@/components/ui'
import { AccentListItem } from '@/components/widgets/AccentListItem'
import { MetaList } from '@/components/widgets/MetaList'
import { SectionCard } from '@/components/widgets/SectionCard'
import { COMMUNITY_CATEGORIES } from '@/constants/categories'
import { tone as getTone } from '@/constants/theme'
import { useActivity } from '@/hooks/useActivity'
import { useAsync } from '@/hooks/useAsync'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useAuth } from '@/hooks/useAuth'
import { useOpenItem } from '@/hooks/useOpenItem'
import { usePreview } from '@/hooks/usePreview'
import { useStore } from '@/hooks/useStore'
import {
  communityPostsStore,
  createCommunityPost,
  deleteCommunityPost,
  getCommunity,
  getCommunityEvents,
  getCommunityPosts,
  getSimilarCommunities,
} from '@/services/communitiesService'
import { cn } from '@/utils/cn'
import { formatShortDate, formatTime } from '@/utils/date'
import { formatCount, plural } from '@/utils/format'

function PostsFeed({ community }) {
  const { user } = useAuth()
  const { isJoined } = useActivity()
  const { data: seed, loading } = useAsync(() => getCommunityPosts(community.id), community.id)
  const userPosts = useStore(communityPostsStore)
  const joined = isJoined(community.id)
  const fullName = user.fullName

  const posts = useMemo(
    () =>
      [...userPosts.filter((p) => p.communityId === community.id), ...(seed ?? [])].sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
      ),
    [userPosts, seed, community.id],
  )

  return (
    <section aria-labelledby="posts-heading" className="flex flex-col gap-4">
      <h2 id="posts-heading" className="text-heading">
        Дописи {!loading && <span className="text-base font-medium text-muted">({posts.length})</span>}
      </h2>

      {joined ? (
        <PostComposer
          authorName={fullName}
          avatarTone={user.avatarTone}
          avatarUrl={user.avatarUrl}
          communityName={community.name}
          onSubmit={(text) => createCommunityPost({ communityId: community.id, author: fullName, authorAvatarUrl: user.avatarUrl, authorAvatarTone: user.avatarTone, text })}
        />
      ) : (
        <Card className="flex flex-col items-start gap-3 border-dashed p-5 sm:flex-row sm:items-center">
          <Lock className="size-5 shrink-0 text-muted" aria-hidden />
          <p className="flex-1 text-sm text-muted">Приєднайтеся до спільноти, щоб публікувати дописи.</p>
          <JoinButton communityId={community.id} size="sm" />
        </Card>
      )}

      {loading ? (
        [0, 1].map((i) => <Skeleton key={i} className="h-36 rounded-card" />)
      ) : posts.length === 0 ? (
        <Card padding="none">
          <EmptyState compact icon={MessageSquareText} title="Дописів ще немає" description="Станьте першим, хто напише в цій спільноті." />
        </Card>
      ) : (
        posts.map((p) => <PostCard key={p.id} post={p} onDelete={deleteCommunityPost} />)
      )}
    </section>
  )
}

function CommunityEvents({ community }) {
  const { data, loading } = useAsync(() => getCommunityEvents(community), community.id)
  const { openPreview } = usePreview()
  if (loading || data.length === 0) return null
  return (
    <SectionCard title="Найближчі події" to="/events" linkLabel="Календар">
      <ul className="-mx-2 flex flex-col gap-1">
        {data.map((e) => (
          <AccentListItem
            key={e.id}
            tone={community.tone}
            title={e.title}
            meta={`${formatShortDate(e.startsAt)}, ${formatTime(e.startsAt)} · ${e.location}`}
            onClick={() => openPreview('event', e.id)}
          />
        ))}
      </ul>
    </SectionCard>
  )
}

function SimilarCommunities({ community }) {
  const { data, loading } = useAsync(() => getSimilarCommunities(community), community.id)
  const open = useOpenItem()
  return (
    <SectionCard title="Схожі спільноти" to="/communities">
      {loading ? (
        <Skeleton className="h-28" />
      ) : (
        <ul className="-mx-2 flex flex-col gap-1">
          {data.map((c) => (
            <AccentListItem
              key={c.id}
              tone={c.tone}
              title={c.name}
              meta={`${formatCount(c.members)} ${plural(c.members, ['учасник', 'учасники', 'учасників'])}`}
              onClick={() => open('community', c.id)}
            />
          ))}
        </ul>
      )}
    </SectionCard>
  )
}

export default function CommunityDetailPage() {
  const { id } = useParams()
  const { data: c, loading, error } = useAsync(() => getCommunity(id), id)
  const { isJoined } = useActivity()
  useDocumentTitle(c?.name)

  if (loading) {
    return (
      <>
        <BackLink to="/communities">Спільноти</BackLink>
        <Skeleton className="h-64 rounded-card" />
      </>
    )
  }

  if (error) {
    return (
      <>
        <BackLink to="/communities">Спільноти</BackLink>
        <Card padding="none">
          <EmptyState
            icon={Users}
            title="Спільноту не знайдено"
            action={
              <Button as={Link} to="/communities">
                До всіх спільнот
              </Button>
            }
          />
        </Card>
      </>
    )
  }

  const cat = COMMUNITY_CATEGORIES[c.category]
  const Icon = cat.icon
  const members = c.members + (isJoined(c.id) ? 1 : 0)

  const aside = (
    <>
      <Card as="section" aria-label="Про спільноту" className="p-5">
        <h2 className="mb-3 text-heading">Про спільноту</h2>
        <p className="text-sm leading-relaxed text-fg/90">{c.about}</p>
        <MetaList
          className="mt-4"
          items={[
            { icon: CalendarClock, label: c.schedule },
            { icon: MapPin, label: c.location },
            { icon: Send, label: `Telegram: ${c.contact}` },
            { icon: Sparkles, label: `Заснована у ${c.foundedYear} році` },
          ]}
        />
        <h3 className="mt-5 mb-2 text-sm font-semibold text-muted">Адміністратори</h3>
        <ul className="flex flex-col gap-2">
          {c.admins.map((name) => (
            <li key={name} className="flex items-center gap-2.5 text-sm font-medium">
              <Avatar name={name} size="sm" />
              {name}
            </li>
          ))}
        </ul>
      </Card>
      <CommunityEvents community={c} />
      <SimilarCommunities community={c} />
    </>
  )

  return (
    <>
      <BackLink to="/communities">Спільноти</BackLink>
      <ContentWithAside aside={aside}>
        <div className="flex flex-col gap-5">
          <Card as="header" padding="none" className="overflow-hidden">
            <div className={cn('relative h-28 bg-gradient-to-br sm:h-32', getTone(c.tone).gradient)} aria-hidden>
              <div className="absolute -top-10 right-10 size-40 rounded-full bg-white/10 blur-2xl" />
            </div>
            <div className="px-6 pb-6 sm:px-8">
              <div className="-mt-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <span className={cn('flex size-20 items-center justify-center rounded-card bg-gradient-to-br text-white ring-4 ring-surface', getTone(c.tone).gradient)}>
                  <Icon className="size-9" aria-hidden />
                </span>
                <JoinButton communityId={c.id} />
              </div>
              <h1 className="mt-4 text-title">{c.name}</h1>
              <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
                <span>{cat.label}</span>
                <span aria-hidden>·</span>
                <span className="flex items-center gap-1.5">
                  <Users className="size-4 text-link" aria-hidden />
                  {formatCount(members)} {plural(members, ['учасник', 'учасники', 'учасників'])}
                </span>
                <span aria-hidden>·</span>
                <span className="flex items-center gap-1.5">
                  <CalendarDays className="size-4 text-link" aria-hidden />
                  {c.schedule}
                </span>
              </p>
              <p className="mt-4 leading-relaxed">{c.description}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {c.tags.map((t) => (
                  <Badge key={t} tone={c.tone}>
                    {t}
                  </Badge>
                ))}
              </div>
            </div>
          </Card>
          <PostsFeed community={c} />
        </div>
      </ContentWithAside>
    </>
  )
}
