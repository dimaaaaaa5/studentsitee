import { useRef, useState } from 'react'
import { SendHorizontal } from 'lucide-react'
import { cn } from '@/utils/cn'

const MAX = 2000

/** Auto-growing message input. Enter sends, Shift+Enter adds a new line. */
export function ChatComposer({ onSend, disabled = false, disabledText, placeholder = 'Написати повідомлення…', autoFocus, className }) {
  const [text, setText] = useState('')
  const ref = useRef(null)

  const resize = () => {
    const el = ref.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`
  }

  const send = () => {
    if (!text.trim() || disabled) return
    onSend(text)
    setText('')
    requestAnimationFrame(resize)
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
      className={cn('flex items-end gap-2 border-t border-line p-3 sm:p-4', className)}
    >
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
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault()
            send()
          }
        }}
        placeholder={placeholder}
        aria-label="Текст повідомлення"
        className="max-h-40 min-h-11 flex-1 resize-none rounded-control border border-line bg-field px-4 py-2.5 text-[0.9375rem] leading-snug text-fg placeholder:text-subtle hover:border-line-strong focus:border-primary focus:ring-4 focus:ring-primary/20 focus:outline-none disabled:opacity-60"
      />
      <button
        type="submit"
        disabled={!text.trim() || disabled}
        aria-label="Надіслати"
        className="flex size-11 shrink-0 items-center justify-center rounded-control bg-primary text-primary-fg transition-[background-color,transform,opacity] hover:bg-primary-hover active:scale-95 disabled:opacity-40"
      >
        <SendHorizontal className="size-5" aria-hidden />
      </button>
    </form>
  )
}
