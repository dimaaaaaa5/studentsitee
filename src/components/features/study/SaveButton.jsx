import { Bookmark, BookmarkCheck } from 'lucide-react'
import { IconButton } from '@/components/ui'
import { useActivity } from '@/hooks/useActivity'
import { cn } from '@/utils/cn'

/** Bookmark toggle for learning resources ("Збережені"). */
export function SaveButton({ resourceId, className }) {
  const { isSaved, toggleSavedResource } = useActivity()
  const saved = isSaved(resourceId)
  return (
    <IconButton
      icon={saved ? BookmarkCheck : Bookmark}
      label={saved ? 'Прибрати зі збережених' : 'Зберегти'}
      aria-pressed={saved}
      size="sm"
      variant="ghost"
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        toggleSavedResource(resourceId)
      }}
      className={cn(saved && 'text-primary-soft-fg', className)}
    />
  )
}
