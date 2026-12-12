/* oxlint-disable jsx-a11y/no-noninteractive-tabindex -- scrollable message logs must be keyboard-focusable to scroll (WCAG 2.1.1, axe scrollable-region-focusable) */
import { Fragment, useEffect, useRef } from 'react'
import { Check, CheckCheck, Clock } from 'lucide-react'
import { cn } from '@/utils/cn'
import { dayKey, formatChatDay, formatTime } from '@/utils/date'
import { MessageAttachment } from './MessageAttachment'
import { TypingIndicator } from './TypingIndicator'

/**
 * Message history with day separators and grouped bubbles.
 *  - isMine(m): own messages go right
 *  - renderAvatar(m): avatar next to a message (first in a group), on both sides
 *  - getAuthorName(m): shown above others' messages (group chats)
 *  - isRead(m): own message was read (two ticks)
 *  - mineClassName: colour of own bubbles
 */
export function ChatMessageList({ messages, isMine, renderAvatar, getAuthorName, isRead, typing, typingLabel, mineClassName = 'bg-primary text-primary-fg', empty, className }) {
  const endRef = useRef(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end', behavior: 'smooth' })
  }, [messages.length, typing])

  if (messages.length === 0 && !typing) return <div className={cn('flex flex-1 items-center justify-center p-6', className)}>{empty}</div>

  return (
    <ol tabIndex={0} className={cn('flex flex-1 flex-col gap-1 overflow-y-auto px-4 py-4 focus-visible:outline-offset-[-2px] sm:px-6', className)} aria-label="Повідомлення" aria-live="polite">
      {messages.map((m, i) => {
        const prev = messages[i - 1]
        const mine = isMine(m)
        const newDay = !prev || dayKey(prev.sentAt) !== dayKey(m.sentAt)
        const firstInGroup = newDay || !prev || isMine(prev) !== mine || prev.authorId !== m.authorId
        return (
          <Fragment key={m.id}>
            {newDay && (
              <li className="my-3 flex justify-center" aria-hidden>
                <span className="rounded-full bg-surface-2 px-3 py-1 text-xs font-medium text-muted">{formatChatDay(new Date(m.sentAt))}</span>
              </li>
            )}
            <li className={cn('flex max-w-[85%] items-end gap-2 animate-fade-up sm:max-w-[70%]', mine ? 'self-end' : 'self-start', firstInGroup && i > 0 && 'mt-2')}>
              {renderAvatar && <span className={cn('w-8 shrink-0', mine && 'order-last', !firstInGroup && 'invisible')}>{renderAvatar(m)}</span>}
              <div className={cn('min-w-0 rounded-2xl px-3.5 py-2', mine ? cn('rounded-br-md', mineClassName) : 'rounded-bl-md bg-surface-2 text-fg')}>
                {!mine && firstInGroup && getAuthorName?.(m) && <p className="mb-0.5 text-xs font-semibold text-link">{getAuthorName(m)}</p>}
                {m.attachment && (
                  <div className={cn(m.text && 'mb-1.5')}>
                    <MessageAttachment attachment={m.attachment} mine={mine} />
                  </div>
                )}
                {m.text && <p className="text-[0.9375rem] leading-snug break-words whitespace-pre-wrap">{m.text}</p>}
                <p className={cn('mt-0.5 flex items-center justify-end gap-1 text-[0.6875rem]', mine ? '' : 'text-muted')}>
                  <time dateTime={m.sentAt}>{formatTime(m.sentAt)}</time>
                  {mine &&
                    (m.sending ? (
                      <Clock className="size-3" role="img" aria-label="Надсилається" />
                    ) : isRead?.(m) ? (
                      <CheckCheck className="size-3.5" role="img" aria-label="Прочитано" />
                    ) : (
                      <Check className="size-3" role="img" aria-label="Надіслано" />
                    ))}
                </p>
              </div>
            </li>
          </Fragment>
        )
      })}
      {typing && (
        <li className="mt-2 self-start">
          <TypingIndicator label={typingLabel} />
        </li>
      )}
      <li ref={endRef} aria-hidden />
    </ol>
  )
}
