import { useState } from 'react'
import { FileText, Loader2 } from 'lucide-react'
import { useAsync } from '@/hooks/useAsync'
import { getAttachmentUrl } from '@/services/messagesService'
import { cn } from '@/utils/cn'

const formatSize = (bytes = 0) => (bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} МБ` : `${Math.max(1, Math.round(bytes / 1024))} КБ`)

/** Photo or file inside a chat bubble. Files are private, so links are temporary. */
export function MessageAttachment({ attachment: a, mine }) {
  const isImage = a.type?.startsWith('image/')
  const { data: url } = useAsync(() => (a.localUrl ? Promise.resolve(a.localUrl) : a.path ? getAttachmentUrl(a.path) : Promise.resolve(null)), a.localUrl ?? a.path ?? '')
  const [opening, setOpening] = useState(false)

  if (isImage) {
    return url ? (
      <a href={url} target="_blank" rel="noreferrer" className="block">
        <img src={url} alt={a.name} className="max-h-72 w-auto max-w-full rounded-xl object-contain" loading="lazy" />
      </a>
    ) : (
      <div className="flex h-40 w-56 items-center justify-center rounded-xl bg-black/10">
        <Loader2 className="size-5 animate-spin opacity-60" aria-label="Завантаження фото" />
      </div>
    )
  }

  const download = async () => {
    if (!a.path) return
    setOpening(true)
    try {
      window.location.assign(await getAttachmentUrl(a.path, a.name))
    } finally {
      setOpening(false)
    }
  }

  return (
    <button
      type="button"
      onClick={download}
      disabled={!a.path || opening}
      className={cn('flex max-w-64 items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors', mine ? 'bg-white/15 hover:bg-white/25' : 'bg-surface hover:bg-surface-3')}
    >
      <FileText className="size-8 shrink-0 opacity-80" aria-hidden />
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold">{a.name}</span>
        <span className="block text-xs opacity-70">{opening ? 'Відкриваємо…' : formatSize(a.size)}</span>
      </span>
    </button>
  )
}
