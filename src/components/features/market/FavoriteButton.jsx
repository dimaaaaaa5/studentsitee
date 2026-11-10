import { Heart } from 'lucide-react'
import { useActivity } from '@/hooks/useActivity'
import { cn } from '@/utils/cn'

/** Heart toggle for marketplace listings ("Обране"). */
export function FavoriteButton({ listingId, variant = 'overlay', className }) {
  const { isFavorite, toggleFavorite } = useActivity()
  const fav = isFavorite(listingId)
  return (
    <button
      type="button"
      aria-pressed={fav}
      aria-label={fav ? 'Прибрати з обраного' : 'Додати в обране'}
      title={fav ? 'Прибрати з обраного' : 'Додати в обране'}
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        toggleFavorite(listingId)
      }}
      className={cn(
        'flex size-9 items-center justify-center rounded-full transition-[background-color,color,transform] active:scale-90',
        variant === 'overlay' ? 'bg-black/35 text-white backdrop-blur-sm hover:bg-black/55' : 'border border-line bg-surface text-muted hover:text-fg',
        fav && 'text-pink-fg',
        fav && variant === 'overlay' && 'text-[#ff7aa8]',
        className,
      )}
    >
      <Heart className={cn('size-[1.1rem]', fav && 'fill-current')} aria-hidden />
    </button>
  )
}
