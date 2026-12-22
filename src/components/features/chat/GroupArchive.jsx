import { useEffect, useMemo, useState } from 'react'
import { Download, FileText, Play } from 'lucide-react'
import { Button, ChipGroup } from '@/components/ui'
import { getAttachmentUrl } from '@/services/messagesService'
import { formatDayMonth } from '@/utils/date'

const PAGE = 30

const isMedia = (a) => a.type?.startsWith('image/') || a.type?.startsWith('video/')

const formatSize = (bytes = 0) => (bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} МБ` : `${Math.max(1, Math.round(bytes / 1024))} КБ`)

/** Temporary signed link to a private chat file. */
function useAttachmentUrl(path, download) {
  const [url, setUrl] = useState('')
  useEffect(() => {
    let active = true
    getAttachmentUrl(path, download)
      .then((u) => active && setUrl(u))
      .catch(() => {})
    return () => {
      active = false
    }
  }, [path, download])
  return url
}

function MediaTile({ attachment: a }) {
  const url = useAttachmentUrl(a.path)
  const video = a.type?.startsWith('video/')
  return (
    <a href={url || undefined} target="_blank" rel="noreferrer" aria-label={a.name} className="relative block aspect-square overflow-hidden rounded-md bg-surface-2">
      {url && (video ? <video src={url} preload="metadata" muted className="size-full object-cover" /> : <img src={url} alt={a.name} loading="lazy" className="size-full object-cover" />)}
      {video && (
        <span className="absolute inset-0 flex items-center justify-center bg-black/20">
          <Play className="size-6 text-white" aria-hidden />
        </span>
      )}
    </a>
  )
}

function FileRow({ attachment: a, sentAt }) {
  const url = useAttachmentUrl(a.path, a.name)
  return (
    <li>
      <a href={url || undefined} download={a.name} className="flex items-center gap-3 rounded-md p-1.5 hover:bg-surface-2">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-surface-2">
          <FileText className="size-5 text-muted" aria-hidden />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium">{a.name}</span>
          <span className="block text-xs text-muted">
            {formatSize(a.size)} · {formatDayMonth(new Date(sentAt))}
          </span>
        </span>
        <Download className="size-4 shrink-0 text-muted" aria-hidden />
      </a>
    </li>
  )
}

/** Архів розмови: усі фото, відео та файли з чату (як у Telegram). */
export function GroupArchive({ messages }) {
  const [tab, setTab] = useState('media')
  const [limit, setLimit] = useState(PAGE)

  const items = useMemo(() => messages.filter((m) => m.attachment?.path).reverse(), [messages])
  const media = useMemo(() => items.filter((m) => isMedia(m.attachment)), [items])
  const files = useMemo(() => items.filter((m) => !isMedia(m.attachment)), [items])

  const options = [
    { value: 'media', label: `Медіа · ${media.length}` },
    { value: 'files', label: `Файли · ${files.length}` },
  ]
  const list = tab === 'media' ? media : files
  const shown = list.slice(0, limit)

  return (
    <section className="border-t border-line px-5 py-4" aria-label="Архів">
      <h3 className="mb-2 text-sm font-semibold text-muted">Архів</h3>
      <ChipGroup
        label="Тип вкладень"
        options={options}
        value={tab}
        onChange={(v) => {
          setTab(v)
          setLimit(PAGE)
        }}
        className="mb-3"
      />
      {list.length === 0 ? (
        <p className="text-sm text-muted">{tab === 'media' ? 'Фото й відео поки немає.' : 'Файлів поки немає.'}</p>
      ) : tab === 'media' ? (
        <div className="grid grid-cols-3 gap-1">
          {shown.map((m) => (
            <MediaTile key={m.id} attachment={m.attachment} />
          ))}
        </div>
      ) : (
        <ul className="flex flex-col gap-1">
          {shown.map((m) => (
            <FileRow key={m.id} attachment={m.attachment} sentAt={m.sentAt} />
          ))}
        </ul>
      )}
      {list.length > limit && (
        <Button variant="ghost" size="sm" className="mt-2 w-full" onClick={() => setLimit((n) => n + PAGE)}>
          Показати ще
        </Button>
      )}
    </section>
  )
}