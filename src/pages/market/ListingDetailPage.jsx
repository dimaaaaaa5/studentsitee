import { useState } from 'react'
import { CalendarDays, CheckCircle2, Eye, MapPin, RotateCcw, Store, Tag, Trash2 } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { BackLink, ContentWithAside } from '@/components/layout'
import { FavoriteButton } from '@/components/features/market/FavoriteButton'
import { SellerCard } from '@/components/features/market/SellerCard'
import { Badge, Button, Card, ConfirmDialog, EmptyState, Skeleton } from '@/components/ui'
import { AccentListItem } from '@/components/widgets/AccentListItem'
import { CoverArt } from '@/components/widgets/CoverArt'
import { MetaList } from '@/components/widgets/MetaList'
import { SectionCard } from '@/components/widgets/SectionCard'
import { CONDITIONS, MARKET_CATEGORIES } from '@/constants/categories'
import { useAsync } from '@/hooks/useAsync'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useAuth } from '@/hooks/useAuth'
import { useOpenItem } from '@/hooks/useOpenItem'
import { useStore } from '@/hooks/useStore'
import { deleteMyListing, getListing, getSellerListings, marketStore, updateMyListing } from '@/services/marketService'
import { cn } from '@/utils/cn'
import { formatDayMonth, formatRelative } from '@/utils/date'
import { formatPrice } from '@/utils/format'

function SellerListings({ listing }) {
  const { data, loading } = useAsync(() => getSellerListings(listing), listing.id)
  const open = useOpenItem()
  if (loading || data.length === 0) return null
  return (
    <SectionCard title="Інші оголошення продавця">
      <ul className="-mx-2 flex flex-col gap-1">
        {data.map((l) => (
          <AccentListItem key={l.id} tone={MARKET_CATEGORIES[l.category].tone} title={l.title} meta={formatPrice(l)} onClick={() => open('listing', l.id)} />
        ))}
      </ul>
    </SectionCard>
  )
}

function OwnerActions({ listing }) {
  const [confirm, setConfirm] = useState(false)
  const navigate = useNavigate()
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant={listing.sold ? 'secondary' : 'primary'}
        leftIcon={listing.sold ? RotateCcw : CheckCircle2}
        onClick={() => updateMyListing(listing.id, { sold: !listing.sold })}
      >
        {listing.sold ? 'Повернути в продаж' : 'Позначити проданим'}
      </Button>
      <Button variant="ghost" leftIcon={Trash2} onClick={() => setConfirm(true)} className="text-danger-fg hover:bg-danger/10 hover:text-danger-fg">
        Видалити
      </Button>
      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={() => {
          deleteMyListing(listing.id)
          navigate('/market?scope=mine', { replace: true })
        }}
        title="Видалити оголошення?"
        description={`«${listing.title}» зникне з ринку.`}
      />
    </div>
  )
}

export default function ListingDetailPage() {
  const { id } = useParams()
  const stored = useStore(marketStore).find((l) => l.id === id)
  const { user } = useAuth()
  const { data, loading, error } = useAsync(() => getListing(id), id)
  // Listings created in this browser come live from the store (sold / deleted).
  const listing = stored ?? (data?.ownerId ? undefined : data)
  useDocumentTitle(listing?.title)

  if (loading && !stored) {
    return (
      <>
        <BackLink to="/market">Ринок</BackLink>
        <Skeleton className="h-96 rounded-card" />
      </>
    )
  }
  if (!listing || error) {
    return (
      <>
        <BackLink to="/market">Ринок</BackLink>
        <Card padding="none">
          <EmptyState
            icon={Store}
            title="Оголошення не знайдено"
            description="Можливо, товар уже продано й оголошення видалено."
            action={
              <Button as={Link} to="/market">
                До ринку
              </Button>
            }
          />
        </Card>
      </>
    )
  }

  const isMine = Boolean(listing.ownerId) && listing.ownerId === user.id
  const cat = MARKET_CATEGORIES[listing.category]
  const condition = listing.condition && CONDITIONS[listing.condition]

  const aside = (
    <>
      <SellerCard seller={listing.seller} contact={listing.contact} isMine={isMine} />
      <SellerListings listing={listing} />
    </>
  )

  return (
    <>
      <BackLink to="/market">Ринок</BackLink>
      <ContentWithAside aside={aside}>
        <Card as="article" padding="none" className="overflow-hidden">
          <CoverArt tone={cat.tone} icon={cat.icon} badge={cat.label} className={cn('h-52 sm:h-64', listing.sold && 'grayscale')}>
            {!isMine && <FavoriteButton listingId={listing.id} className="absolute top-3 right-3" />}
            {listing.sold && <span className="absolute inset-x-0 bottom-0 bg-black/60 py-2 text-center text-sm font-bold tracking-widest text-white uppercase">Продано</span>}
          </CoverArt>
          <div className="p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-3">
              <p className={cn('text-title', listing.price === 0 && 'text-green-fg')}>{formatPrice(listing)}</p>
              {listing.negotiable && <Badge variant="outline" icon={Tag}>Можливий торг</Badge>}
            </div>
            <h1 className="mt-2 text-2xl leading-tight font-bold break-words">{listing.title}</h1>
            <div className="mt-3 flex flex-wrap gap-2">
              {condition && <Badge tone={condition.tone}>{condition.label}</Badge>}
              <Badge tone={cat.tone}>{cat.label}</Badge>
            </div>
            <MetaList
              className="mt-5"
              items={[
                { icon: MapPin, label: listing.location },
                { icon: CalendarDays, label: `Розміщено ${formatDayMonth(listing.createdAt)} (${formatRelative(listing.createdAt)})` },
                { icon: Eye, label: `${listing.views} переглядів` },
              ]}
            />
            <h2 className="mt-6 mb-2 text-heading">Опис</h2>
            <p className="leading-relaxed break-words whitespace-pre-line text-fg/90">{listing.description}</p>
            {isMine && (
              <div className="mt-6 border-t border-line pt-5">
                <OwnerActions listing={listing} />
              </div>
            )}
          </div>
        </Card>
      </ContentWithAside>
    </>
  )
}
