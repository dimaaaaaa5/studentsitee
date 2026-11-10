import { useState } from 'react'
import { ArrowLeft, Ghost, Loader2, LogOut, Shuffle, Trash2 } from 'lucide-react'
import { Badge, Button, Card, ChipGroup, ConfirmDialog, EmptyState, IconButton } from '@/components/ui'
import { ChatComposer } from '@/components/features/chat/ChatComposer'
import { ChatMessageList } from '@/components/features/chat/ChatMessageList'
import { AnonAvatar } from '@/components/features/anonymous/AnonAvatar'
import { AnonIdentityCard } from '@/components/features/anonymous/AnonIdentityCard'
import { DemoNotice } from '@/components/widgets/DemoNotice'
import { ANON_TOPICS } from '@/data/anonymous'
import { useAnonChat } from '@/hooks/useAnonChat'
import { aliasLabel, changeAlias, clearAnonHistory, deleteAnonConversation, endConversation, sendAnonMessage, startConversation } from '@/services/anonymousService'
import { cn } from '@/utils/cn'
import { formatChatTime } from '@/utils/date'

const TOPIC_OPTIONS = Object.entries(ANON_TOPICS).map(([value, t]) => ({ value, label: t.label }))

/** Separate anonymous chat: pseudonymous identity, topic matching, history. */
export default function AnonymousChatPage() {
  const { store, alias, conversations } = useAnonChat()
  const [activeId, setActiveId] = useState(() => conversations[0]?.id ?? null)
  const [topic, setTopic] = useState('random')
  const [searching, setSearching] = useState(false)
  const [typing, setTyping] = useState(false)
  const [confirm, setConfirm] = useState(null) // 'end' | 'delete' | 'clear'
  const [mobileChat, setMobileChat] = useState(false)

  const active = conversations.find((c) => c.id === activeId)

  const find = () => {
    setSearching(true)
    startConversation(store, topic, (id) => {
      setSearching(false)
      setActiveId(id)
      setMobileChat(true)
    })
  }

  const runConfirm = () => {
    if (confirm === 'end') endConversation(store, active.id)
    if (confirm === 'delete') {
      deleteAnonConversation(store, active.id)
      setActiveId(null)
      setMobileChat(false)
    }
    if (confirm === 'clear') {
      clearAnonHistory(store)
      setActiveId(null)
      setMobileChat(false)
    }
    setConfirm(null)
  }

  return (
    <Card padding="none" className="flex h-[calc(100dvh-var(--spacing-header)-var(--spacing-bottom-nav)-2.5rem)] overflow-hidden lg:h-[calc(100dvh-var(--spacing-header)-2rem)]">
      {/* Left: identity, new chat, history */}
      <div className={cn('flex w-full min-h-0 flex-col gap-4 overflow-y-auto border-line p-4 lg:w-96 lg:shrink-0 lg:border-r [&>*]:shrink-0', mobileChat && 'hidden lg:flex')}>
        <h1 className="text-xl font-bold">Анонімний чат</h1>
        <AnonIdentityCard alias={alias} onChangeAlias={() => changeAlias(store)} />

        <section aria-label="Нова розмова" className="flex flex-col gap-3">
          <h2 className="font-semibold">Нова розмова</h2>
          <ChipGroup label="Тема розмови" options={TOPIC_OPTIONS} value={topic} onChange={setTopic} className="flex-wrap" />
          <Button leftIcon={searching ? Loader2 : Shuffle} onClick={find} disabled={searching} className={cn(searching && '[&_svg]:animate-spin')}>
            {searching ? 'Шукаємо співрозмовника…' : 'Знайти співрозмовника'}
          </Button>
        </section>

        <section aria-label="Історія розмов" className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Історія</h2>
            {conversations.length > 0 && (
              <button type="button" onClick={() => setConfirm('clear')} className="text-xs font-semibold text-danger-fg hover:underline">
                Очистити все
              </button>
            )}
          </div>
          {conversations.length === 0 ? (
            <p className="text-sm text-muted">Розмов ще немає.</p>
          ) : (
            <ul className="flex flex-col gap-1">
              {conversations.map((c) => {
                const last = c.messages.at(-1)
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveId(c.id)
                        setMobileChat(true)
                      }}
                      aria-current={c.id === activeId ? 'true' : undefined}
                      className={cn('flex w-full items-center gap-3 rounded-control p-2.5 text-left transition-colors', c.id === activeId ? 'bg-violet/15' : 'hover:bg-surface-2')}
                    >
                      <AnonAvatar tone={c.partner.tone} size="sm" />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className="truncate font-semibold">{aliasLabel(c.partner)}</span>
                          {last && <span className="ml-auto shrink-0 text-xs text-subtle">{formatChatTime(last.sentAt)}</span>}
                        </span>
                        <span className="mt-0.5 flex items-center gap-2">
                          <span className="truncate text-sm text-muted">{last ? `${last.mine ? 'Ви: ' : ''}${last.text}` : ANON_TOPICS[c.topic].label}</span>
                          {c.endedAt && (
                            <Badge size="sm" variant="outline" className="ml-auto">
                              Завершено
                            </Badge>
                          )}
                        </span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        <DemoNotice className="mt-auto">Співрозмовники симульовані — відповіді генеруються автоматично. Історія зберігається лише в цьому браузері.</DemoNotice>
      </div>

      {/* Right: chat */}
      <section className={cn('min-w-0 flex-1 flex-col', mobileChat ? 'flex' : 'hidden lg:flex')} aria-label="Анонімна розмова">
        {active ? (
          <>
            <header className="flex items-center gap-3 border-b border-line px-3 py-3 sm:px-5">
              <IconButton icon={ArrowLeft} label="До списку" variant="ghost" size="sm" className="lg:hidden" onClick={() => setMobileChat(false)} />
              <AnonAvatar tone={active.partner.tone} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">{aliasLabel(active.partner)}</p>
                <p className="truncate text-xs text-muted">
                  {ANON_TOPICS[active.topic].label} · {typing ? 'друкує…' : active.endedAt ? 'розмову завершено' : 'анонімно'}
                </p>
              </div>
              {active.endedAt ? (
                <Button size="sm" variant="ghost" leftIcon={Trash2} onClick={() => setConfirm('delete')}>
                  <span className="hidden sm:inline">Видалити</span>
                </Button>
              ) : (
                <Button size="sm" variant="secondary" leftIcon={LogOut} onClick={() => setConfirm('end')}>
                  Завершити
                </Button>
              )}
            </header>
            <p className="border-b border-line bg-violet/10 px-5 py-2 text-center text-xs text-violet-fg">
              Ви пишете як <strong>{aliasLabel(alias)}</strong>. Не діліться особистими даними й будьте ввічливими.
            </p>
            <ChatMessageList
              messages={active.messages}
              isMine={(m) => m.mine}
              mineClassName="bg-[#6a3ff0] text-white"
              renderAvatar={() => <AnonAvatar tone={active.partner.tone} size="sm" className="size-8" />}
              typing={typing}
              typingLabel={`${active.partner.name} пише…`}
            />
            <ChatComposer
              key={active.id}
              disabled={Boolean(active.endedAt)}
              disabledText="Розмову завершено. Почніть нову, щоб поспілкуватися ще."
              placeholder="Анонімне повідомлення…"
              onSend={(text) => sendAnonMessage(store, active.id, text, { onTyping: setTyping })}
            />
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center">
            <EmptyState icon={Ghost} title="Анонімна розмова" description="Оберіть тему й натисніть «Знайти співрозмовника» або відкрийте розмову з історії." />
          </div>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(confirm)}
        onClose={() => setConfirm(null)}
        onConfirm={runConfirm}
        confirmLabel={confirm === 'end' ? 'Завершити' : 'Видалити'}
        title={{ end: 'Завершити розмову?', delete: 'Видалити розмову?', clear: 'Очистити всю історію?' }[confirm] ?? ''}
        description={
          {
            end: 'Співрозмовник більше не зможе вам написати. Історія залишиться.',
            delete: 'Розмову буде видалено з цього браузера.',
            clear: 'Усі анонімні розмови буде видалено з цього браузера.',
          }[confirm]
        }
      />
    </Card>
  )
}
