import { AlertCircle } from 'lucide-react'
import { EventPreview } from '@/components/features/events/EventPreview'
import { EmptyState, Modal, Skeleton } from '@/components/ui'
import { useAsync } from '@/hooks/useAsync'
import { usePreview } from '@/hooks/usePreview'
import { getItem } from '@/services/contentService'

// Quick-view dialogs for content types that don't have their own page yet.
// Announcements, communities and projects open their detail pages instead (see useOpenItem).
const RENDERERS = {
  event: EventPreview,
}

function PreviewBody({ type, id }) {
  const { data, loading, error } = useAsync(() => getItem(type, id), `${type}:${id}`)
  const Renderer = RENDERERS[type]

  if (loading) {
    return (
      <div aria-busy="true">
        <Skeleton className="h-40 rounded-none" />
        <div className="space-y-3 p-6">
          <Skeleton className="h-7 w-2/3" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </div>
      </div>
    )
  }
  if (error || !Renderer) {
    return <EmptyState icon={AlertCircle} title="Матеріал не знайдено" description="Можливо, його було видалено або посилання застаріло." />
  }
  return <Renderer item={data} />
}

/** Global dialog driven by `?preview=type:id` (see usePreview). Mounted once in AppLayout. */
export function PreviewDialog() {
  const { preview, closePreview } = usePreview()

  return (
    <Modal open={Boolean(preview)} onClose={closePreview} ariaLabel="Перегляд" size="md" bodyClassName="p-0">
      {preview && <PreviewBody key={`${preview.type}:${preview.id}`} type={preview.type} id={preview.id} />}
    </Modal>
  )
}
