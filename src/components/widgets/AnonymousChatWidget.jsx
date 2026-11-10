/* oxlint-disable jsx-a11y/no-noninteractive-tabindex -- scrollable message logs must be keyboard-focusable to scroll (WCAG 2.1.1, axe scrollable-region-focusable) */
import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, SendHorizontal, Shuffle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui'
import { TypingIndicator } from '@/components/features/chat/TypingIndicator'
import { useAnonChat } from '@/hooks/useAnonChat'
import { aliasLabel, sendAnonMessage, startConversation } from '@/services/anonymousService'
import { cn } from '@/utils/cn'
import { formatTime } from '@/utils/date'

/**
 * "Анонімний чат" sidebar widget (slide 2): the latest active anonymous conversation.
 * Full interface lives at /anonymous.
 */
export function AnonymousChatWidget({ className }) {
  const { store, alias, conversations } = useAnonChat()
  const active = conversations.find((c) => !c.endedAt)
  const [draft, setDraft] = useState('')
  const [typing, setTyping] = useState(false)
  const [searching, setSearching] = useState(false)
  const listRef = useRef(null)

  useEffect(() => {
    const el = listRef.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [active?.messages.length, typing])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!active) return
    sendAnonMessage(store, active.id, draft, { onTyping: setTyping })
    setDraft('')
  }

  return (
    <section
      aria-label="Анонімний чат"
      className={cn('flex min-h-0 flex-col rounded-card border border-violet/30 bg-gradient-to-b from-violet/20 via-surface to-surface p-3 shadow-card', className)}
    >
      <header className="flex items-center justify-between px-1 pt-1 pb-2">
        <h2 className="text-base font-bold">Анонімний чат</h2>
        <Link to="/anonymous" className="flex items-center gap-0.5 rounded-md text-xs font-semibold text-link hover:text-fg">
          Відкрити
          <ArrowUpRight className="size-3.5" aria-hidden />
        </Link>
      </header>
      <p className="truncate px-1 pb-2 text-[0.6875rem] text-muted" title="Ваш псевдонім">
        Ви: {aliasLabel(alias)}
      </p>

      {active ? (
        <>
          <ol ref={listRef} tabIndex={0} aria-label="Повідомлення анонімного чату" className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto rounded-lg px-1 pb-2" aria-live="polite">
            {active.messages.map((m) => (
              <li
                key={m.id}
                className={cn(
                  'max-w-[88%] rounded-2xl px-3.5 py-2 text-sm leading-snug animate-fade-up',
                  m.mine ? 'self-end rounded-br-md bg-[#6a3ff0] text-white' : 'self-start rounded-bl-md bg-white text-[#0e1540] light:bg-surface-2 light:text-fg',
                )}
              >
                <p className="break-words">{m.text}</p>
                <time dateTime={m.sentAt} className={cn('mt-0.5 block text-[0.625rem]', m.mine ? 'text-white/90' : 'text-[#4b5480]')}>
                  {formatTime(m.sentAt)}
                </time>
              </li>
            ))}
            {typing && <TypingIndicator label="" className="self-start" />}
          </ol>
          <form onSubmit={handleSubmit} className="mt-1 flex items-center gap-1 rounded-full border border-line bg-field p-1 pl-4 focus-within:border-primary">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Написати…"
              aria-label="Повідомлення в анонімний чат"
              maxLength={500}
              className="min-w-0 flex-1 bg-transparent text-sm text-fg placeholder:text-subtle focus:outline-none"
            />
            <button type="submit" disabled={!draft.trim()} aria-label="Надіслати" className="flex size-9 items-center justify-center rounded-full text-link transition-colors hover:bg-primary/15 disabled:opacity-40">
              <SendHorizontal className="size-[1.1rem]" aria-hidden />
            </button>
          </form>
        </>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-2 py-4 text-center">
          <p className="text-sm text-muted">Немає активної розмови.</p>
          <Button
            size="sm"
            leftIcon={Shuffle}
            loading={searching}
            onClick={() => {
              setSearching(true)
              startConversation(store, 'random', () => setSearching(false))
            }}
          >
            Знайти співрозмовника
          </Button>
        </div>
      )}
    </section>
  )
}
