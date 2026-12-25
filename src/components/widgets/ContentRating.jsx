import { useState } from 'react'
import { Star } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { rateContent } from '@/services/contentRatingsService'
import { cn } from '@/utils/cn'

export function ContentRating({ type, id, ratingAverage, ratingCount, myRating }) {
  const { user } = useAuth()
  const initialRating = { average: ratingAverage ?? null, count: ratingCount ?? 0, mine: myRating ?? null }
  const sourceKey = `${initialRating.average ?? ''}:${initialRating.count}:${initialRating.mine ?? ''}`
  const [savedRating, setSavedRating] = useState({ sourceKey, value: initialRating })
  const rating = savedRating.sourceKey === sourceKey ? savedRating.value : initialRating
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function submit(score) {
    if (!user || saving) return
    setSaving(true)
    setError('')
    try {
      const next = await rateContent(type, id, score)
      setSavedRating({ sourceKey, value: { average: next.ratingAverage, count: next.ratingCount, mine: next.myRating } })
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const filled = rating.average == null ? 0 : Math.round(rating.average)

  return (
    <div className="relative z-10 mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs" aria-label="Оцінка">
      <div className="flex items-center" aria-label={rating.count ? `Середня оцінка ${rating.average.toFixed(1)} з 5` : 'Оцінок поки немає'}>
        {[1, 2, 3, 4, 5].map((score) => (
          <button
            key={score}
            type="button"
            disabled={!user || saving}
            onClick={() => submit(score)}
            aria-label={`Оцінити на ${score} з 5`}
            aria-pressed={rating.mine === score}
            className="rounded-sm p-0.5 text-amber-fg focus-visible:outline-2 focus-visible:outline-link disabled:cursor-default"
          >
            <Star className={cn('size-4', score <= filled ? 'fill-current' : 'text-subtle')} aria-hidden />
          </button>
        ))}
      </div>
      <span className="font-semibold tabular-nums">
        {rating.count ? `${rating.average.toFixed(1)} / 5` : 'Ще немає оцінок'}
      </span>
      {rating.count > 0 && <span className="text-subtle">({rating.count})</span>}
      {user ? (
        <span className="text-subtle">{rating.mine ? `Ваша оцінка: ${rating.mine}` : 'Оцініть'}</span>
      ) : (
        <span className="text-subtle">Увійдіть, щоб оцінити</span>
      )}
      {error && <span role="alert" className="w-full text-danger-fg">{error}</span>}
    </div>
  )
}
