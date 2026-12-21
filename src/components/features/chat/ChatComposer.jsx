import { useRef, useState } from 'react'
import { Paperclip, SendHorizontal, Smile, X } from 'lucide-react'
import { useClickOutside } from '@/hooks/useClickOutside'
import { cn } from '@/utils/cn'

const MAX = 2000

const EMOJIS = [
  '😀', '😂', '🥲', '😊', '😍', '😎', '🤔', '😅', '😢', '😡', '🥳', '😴',
  '👍', '👎', '👏', '🙏', '💪', '🤝', '👋', '✌️', '🔥', '❤️', '💯', '✅',
  '🎉', '⭐', '📚', '💻', '🚀', '☕', '⚽', '🎮', '📌', '❓', '❗', '😉',
]

const iconButton = 'flex size-11 shrink-0 items-center justify-center rounded-control text-muted transition-colors hover:bg-surface-2 hover:text-fg disabled:opacity-40'

/**
 * Message input: auto-growing text, smileys, photo / file.
 * Enter sends, Shift+Enter adds a new line. onSend(text, file) may return a promise.
 */
export function ChatComposer({ onSend, disabled = false, disabledText, placeholder = 'Повідомлення…', autoFocus, allowFiles = false, className }) {
  const [text, setText] = useState('')
  const [file, setFile] = useState(null)
  const [emojiOpen, setEmojiOpen] = useState(false)
  const [error, setError] = useState('')
  const ref = useRef(null)
  const fileRef = useRef(null)
  const emojiRef = useRef(null)
  useClickOutside(emojiRef, () => setEmojiOpen(false), emojiOpen)

  const resize = () => {
    const el = ref.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`
    // Смуга прокрутки — лише коли текст не вміщається в 160 px.
    el.style.overflowY = el.scrollHeight > 160 ? 'auto' : 'hidden'
  }

  const send = () => {
    if ((!text.trim() && !file) || disabled) return
    setError('')
    Promise.resolve(onSend(text, file ?? undefined)).catch((err) => setError(err?.message ?? 'Не вдалося надіслати.'))
    setText('')
    setFile(null)
    requestAnimationFrame(resize)
  }

  const insertEmoji = (emoji) => {
    const el = ref.current
    const start = el?.selectionStart ?? text.length
    const end = el?.selectionEnd ?? text.length
    setText((t) => t.slice(0, start) + emoji + t.slice(end))
    requestAnimationFrame(() => {
      el?.focus()
      el?.setSelectionRange(start + emoji.length, start + emoji.length)
    })
  }

  if (disabled && disabledText) {
    return <div className={cn('border-t border-line px-4 py-4 text-center text-sm text-muted', className)}>{disabledText}</div>
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        send()
      }}
      className={cn('border-t border-line p-3 sm:p-4', className)}
    >
      {(file || error) && (
        <div className="mb-2 flex flex-wrap items-center gap-2">
          {file && (
            <span className="flex max-w-full items-center gap-2 rounded-full bg-surface-2 py-1 pr-1 pl-3 text-sm">
              <Paperclip className="size-3.5 shrink-0 text-muted" aria-hidden />
              <span className="truncate">{file.name}</span>
              <button type="button" onClick={() => setFile(null)} aria-label="Прибрати файл" className="rounded-full p-1 hover:bg-surface-3">
                <X className="size-3.5" aria-hidden />
              </button>
            </span>
          )}
          {error && (
            <p role="alert" className="text-sm text-danger-fg">
              {error}
            </p>
          )}
        </div>
      )}
      <div className="flex items-end gap-1.5 sm:gap-2">
        {allowFiles && (
          <>
            <button type="button" className={iconButton} onClick={() => fileRef.current?.click()} disabled={disabled} aria-label="Додати фото або файл">
              <Paperclip className="size-5" aria-hidden />
            </button>
            <input
              ref={fileRef}
              type="file"
              className="sr-only"
              tabIndex={-1}
              aria-hidden
              onChange={(e) => {
                setFile(e.target.files?.[0] ?? null)
                e.target.value = ''
              }}
            />
          </>
        )}
        <div ref={emojiRef} className="relative">
          <button type="button" className={iconButton} onClick={() => setEmojiOpen((o) => !o)} disabled={disabled} aria-label="Смайлики" aria-expanded={emojiOpen}>
            <Smile className="size-5" aria-hidden />
          </button>
          {emojiOpen && (
            <div role="dialog" aria-label="Смайлики" className="absolute bottom-full left-0 z-20 mb-2 grid w-72 grid-cols-6 gap-1 rounded-card border border-line bg-surface p-2 shadow-lg">
              {EMOJIS.map((emoji) => (
                <button key={emoji} type="button" onClick={() => insertEmoji(emoji)} className="rounded-md p-1.5 text-xl transition-colors hover:bg-surface-2" aria-label={emoji}>
                  {emoji}
                </button>
              ))}
            </div>
          )}
        </div>
        <textarea
          ref={ref}
          rows={1}
          value={text}
          maxLength={MAX}
          autoFocus={autoFocus}
          disabled={disabled}
          onChange={(e) => {
            setText(e.target.value)
            resize()
          }}
          onPaste={(e) => {
            // Вставлене зображення (Ctrl+V) — як вкладення.
            const pasted = allowFiles && [...e.clipboardData.files].find((f) => f.type.startsWith('image/'))
            if (pasted) {
              e.preventDefault()
              setFile(pasted)
            }
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault()
              send()
            }
          }}
          placeholder={placeholder}
          aria-label="Текст повідомлення"
          className="max-h-40 min-h-11 min-w-0 flex-1 resize-none overflow-y-hidden rounded-control border border-line bg-field px-4 py-2.5 text-[0.9375rem] leading-snug text-fg placeholder:text-subtle hover:border-line-strong focus:border-primary focus:ring-4 focus:ring-primary/20 focus:outline-none disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={(!text.trim() && !file) || disabled}
          aria-label="Надіслати"
          className="flex size-11 shrink-0 items-center justify-center rounded-control bg-primary text-primary-fg transition-[background-color,transform,opacity] hover:bg-primary-hover active:scale-95 disabled:opacity-40"
        >
          <SendHorizontal className="size-5" aria-hidden />
        </button>
      </div>
    </form>
  )
}
