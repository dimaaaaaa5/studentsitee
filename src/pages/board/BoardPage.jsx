import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { CalendarClock, Check, ChevronDown, MapPin, MessageSquare, Plus, Send, Star, StickyNote, Trash2 } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { ReportButton } from '@/components/features/board/ReportDialog'
import { PageHeader } from '@/components/layout'
import { Avatar, Badge, Button, IconButton, Card, Chip, ChipGroup, ConfirmDialog, EmptyState, Field, Input, Modal, Skeleton, Textarea } from '@/components/ui'
import { MetaList } from '@/components/widgets/MetaList'
import { SearchField } from '@/components/widgets/SearchField'
import { BOARD_CATEGORIES } from '@/constants/categories'
import { tone } from '@/constants/theme'
import { useAsync } from '@/hooks/useAsync'
import { useAuth } from '@/hooks/useAuth'
import { useMessages } from '@/hooks/useMessages'
import { useOnlineIds } from '@/hooks/useOnline'
import { useQueryState } from '@/hooks/useQueryState'
import { createBoardPost, deleteBoardPost, filterBoardPosts, getBoardPosts } from '@/services/boardService'
import { openDirectConversation } from '@/services/messagesService'
import { getRatingsMap, sortByRating } from '@/services/ratingsService'
import { cn } from '@/utils/cn'
import { formatRelative } from '@/utils/date'
import ContentRating from '@/components/ContentRating'

const CATEGORY_ENTRIES = Object.entries(BOARD_CATEGORIES)
const CATEGORY_OPTIONS = CATEGORY_ENTRIES.map(([value, c]) => ({ value, label: c.label }))
const INITIAL = { category: 'sport', title: '', text: '', schedule: '', location: '', contact: '' }

function CategoryMultiSelect({ selectedCategories, onChange }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const isAll = selectedCategories.length === 0

  const toggleCategory = (key) => {
    if (selectedCategories.includes(key)) {
      onChange(selectedCategories.filter((c) => c !== key))
    } else {
      onChange([...selectedCategories, key])
    }
  }

  const labelText = isAll
    ? 'Усі'
    : selectedCategories.length === 1
      ? BOARD_CATEGORIES[selectedCategories[0]]?.short ?? BOARD_CATEGORIES[selectedCategories[0]]?.label ?? selectedCategories[0]
      : `${selectedCategories.length} обрано`

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex h-11 w-full items-center justify-between gap-2 rounded-control border border-border bg-surface px-3.5 text-sm font-medium text-ink transition hover:border-border-strong @2xl:w-auto @2xl:min-w-[170px]"
        aria-expanded={open}
        aria-haspopup="listbox"
      >
        <span className="truncate">
          <span className="text-muted">Категорія: </span>
          <span className="font-semibold">{labelText}</span>
        </span>
        <ChevronDown className={cn('size-4 shrink-0 text-muted transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <div
          role="listbox"
          aria-multiselectable="true"
          className="absolute right-0 z-30 mt-2 w-56 rounded-card border border-border bg-surface p-1.5 shadow-xl"
        >
          <button
            type="button"
            onClick={() => onChange([])}
            className={cn(
              'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition hover:bg-surface-hover',
              isAll && 'bg-primary/10 font-semibold text-ink',
            )}
          >
            <span
              className={cn(
                'flex size-4 shrink-0 items-center justify-center rounded border',
                isAll ? 'border-primary bg-primary text-white' : 'border-border-strong bg-transparent',
              )}
            >
              {isAll && <Check className="size-3 stroke-[3]" />}
            </span>
            <span>Усі</span>
          </button>

          <div className="my-1 h-px bg-border" />

          {CATEGORY_ENTRIES.map(([key, c]) => {
            const checked = selectedCategories.includes(key)
            return (
              <button
                key={key}
                type="button"
                onClick={() => toggleCategory(key)}
                className={cn(
                  'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition hover:bg-surface-hover',
                  checked && 'bg-primary/10 font-medium text-ink',
                )}
              >
                <span
                  className={cn(
                    'flex size-4 shrink-0 items-center justify-center rounded border',
                    checked ? 'border-primary bg-primary text-white' : 'border-border-strong bg-transparent',
                  )}
                >
                  {checked && <Check className="size-3 stroke-[3]" />}
                </span>
                <span className={cn('size-2 rounded-full', tone(c.tone).bar)} aria-hidden />
                <span>{c.label}</span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

function NewPostModal({ open, onClose, onCreated }) {
  const [values, setValues] = useState(INITIAL)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const set = (key) => (value) => {
    setValues((v) => ({ ...v, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined, form: undefined }))
  }

  const submit = async (e) => {
    e.preventDefault()
    if (values.title.trim().length < 3) return setErrors({ title: 'Заголовок має містити щонайменше 3 символи.' })
    setSaving(true)
    try {
      onCreated(await createBoardPost(values))
      setValues(INITIAL)
      onClose()
    } catch (err) {
      setErrors({ form: err.message })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Нове оголошення" description="Футбол, вокал, навчальна група, настолки — зберіть своїх." size="lg">
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <Field id="board-category" label="Категорія">
          <ChipGroup label="Категорія" options={CATEGORY_OPTIONS} value={values.category} onChange={set('category')} />
        </Field>
        <Input label="Заголовок" required maxLength={120} placeholder="Наприклад, «Шукаємо 2 гравців на футбол»" value={values.title} onChange={(e) => set('title')(e.target.value)} error={errors.title} />
        <Textarea label="Опис" rows={4} maxLength={2000} placeholder="Кого шукаєте, рівень, що взяти з собою" value={values.text} onChange={(e) => set('text')(e.target.value)} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Коли" maxLength={120} placeholder="Щочетверга о 18:00" value={values.schedule} onChange={(e) => set('schedule')(e.target.value)} />
          <Input label="Де" maxLength={120} placeholder="Спортзал, корпус 1" value={values.location} onChange={(e) => set('location')(e.target.value)} />
        </div>
        <Input label="Контакт" maxLength={120} placeholder="@telegram_group або телефон" hint="Необов’язково — вам також можна написати в повідомленнях." value={values.contact} onChange={(e) => set('contact')(e.target.value)} />
        {errors.form && (
          <p role="alert" className="text-sm text-danger-fg">
            {errors.form}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Скасувати
          </Button>
          <Button type="submit" leftIcon={StickyNote} loading={saving}>
            Опублікувати
          </Button>
        </div>
      </form>
    </Modal>
  )
}

function BoardCard({ post: p, ratingStat, canDelete, isMine, online, onDelete, onMessage }) {
  const cat = BOARD_CATEGORIES[p.category] ?? BOARD_CATEGORIES.other
  const [confirm, setConfirm] = useState(false)
  return (
    <Card as="article" className="flex flex-col p-5 animate-fade-up">
      <div className="flex items-start justify-between gap-2">
        <Badge tone={cat.tone} icon={cat.icon}>
          {cat.short ?? cat.label}
        </Badge>
        <div className="flex items-center gap-2">
          {ratingStat && (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-950/75 px-2 py-0.5 text-[11px] font-bold text-amber-400">
              <Star className="size-3 fill-amber-400 text-amber-400" />
              <span>{ratingStat.avg.toFixed(1)}</span>
              <span className="font-medium text-slate-300">({ratingStat.count})</span>
            </span>
          )}
          <time dateTime={p.createdAt} className="text-xs text-subtle">
            {formatRelative(p.createdAt)}
          </time>
        </div>
      </div>
      <h2 className="mt-3 text-lg font-bold break-words">{p.title}</h2>
      {p.text && <p className="mt-2 text-sm leading-relaxed break-words whitespace-pre-line text-fg/90">{p.text}</p>}
      {(p.schedule || p.location || p.contact) && (
        <MetaList
          className="mt-3"
          items={[p.schedule && { icon: CalendarClock, label: p.schedule }, p.location && { icon: MapPin, label: p.location }, p.contact && { icon: Send, label: p.contact }]}
        />
      )}
      <ContentRating targetType="board" targetId={p.id} targetTitle={p.title} />
      {/* Автор окремим рядком, дії під ним — вміщається навіть у вузькій картці (3 колонки). */}
      <div className="mt-auto pt-4">
        <div className="flex flex-col gap-2 border-t border-line pt-3">
          <Link to={isMine ? '/profile' : `/students/${p.ownerId}`} className="flex min-w-0 items-center gap-2 self-start rounded-control hover:underline">
            <Avatar name={p.author.name} src={p.author.avatarUrl} tone={p.author.avatarTone} size="xs" status={online ? 'online' : undefined} />
            <span className="truncate text-sm font-medium">{isMine ? 'Ви' : p.author.name}</span>
          </Link>
          <div className="flex items-center gap-1">
            {!isMine && (
              <Button size="sm" variant="soft" leftIcon={MessageSquare} onClick={onMessage} className="mr-auto">
                Написати
              </Button>
            )}
            {!isMine && <ReportButton kind="post" item={p} iconOnly />}
            {canDelete && (
              <IconButton
                icon={Trash2}
                label="Видалити оголошення"
                title="Видалити"
                variant="ghost"
                size="sm"
                onClick={() => setConfirm(true)}
                className={isMine ? 'ml-auto text-danger-fg hover:bg-danger/10' : 'text-danger-fg hover:bg-danger/10'}
              />
            )}
          </div>
        </div>
      </div>
      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={() => {
          setConfirm(false)
          onDelete()
        }}
        title="Видалити оголошення?"
        description={`«${p.title}» зникне з дошки.`}
      />
    </Card>
  )
}

/** Студ-дошка: оголошення студентів про футбол, вокал, навчальні групи тощо. */
export default function BoardPage() {
  const { user } = useAuth()
  const { store } = useMessages()
  const online = useOnlineIds()
  const navigate = useNavigate()
  const [q, setQ] = useQueryState('q')
  const [category, setCategory] = useQueryState('category', 'all')
  const [mine, setMine] = useQueryState('mine')
  const [newOpen, setNewOpen] = useState(false)
  const [error, setError] = useState('')
  const [ratingsMap, setRatingsMap] = useState({})
  const { data, loading } = useAsync(getBoardPosts)
  const [changes, setChanges] = useState({ added: [], removed: [] })
  const deferredQ = useDeferredValue(q)

  useEffect(() => {
    let active = true
    getRatingsMap('board').then((map) => {
      if (active) setRatingsMap(map)
    })
    return () => {
      active = false
    }
  }, [])

  const selectedCategories = useMemo(() => {
    if (!category || category === 'all') return []
    return category.split(',').filter((k) => BOARD_CATEGORIES[k])
  }, [category])

  const handleCategoriesChange = (next) => {
    setCategory(next.length === 0 ? 'all' : next.join(','))
  }

  const posts = useMemo(() => {
    const all = [...changes.added, ...(data ?? [])].filter((p) => !changes.removed.includes(p.id))
    const base = filterBoardPosts(all, { q: deferredQ, category: 'all', mine: mine === '1', userId: user.id })
    const filtered = selectedCategories.length === 0 ? base : base.filter((p) => selectedCategories.includes(p.category))
    return sortByRating(filtered, ratingsMap)
  }, [data, changes, deferredQ, selectedCategories, mine, user.id, ratingsMap])

  const remove = async (id) => {
    setChanges((c) => ({ ...c, removed: [...c.removed, id] }))
    try {
      await deleteBoardPost(id)
    } catch (err) {
      setChanges((c) => ({ ...c, removed: c.removed.filter((x) => x !== id) }))
      setError(err.message)
    }
  }

  const message = async (studentId) => {
    try {
      navigate(`/messages/${await openDirectConversation(store, studentId)}`)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <>
      <PageHeader
        title="Студ-дошка"
        description="Оголошення студентів: збирайте команду на футбол, гурт, навчальну групу чи настолки."
        actions={
          <Button leftIcon={Plus} onClick={() => setNewOpen(true)}>
            Додати оголошення
          </Button>
        }
      />

      <div className="mb-4 flex flex-col gap-3 @2xl:flex-row">
        <SearchField value={q} onChange={setQ} placeholder="Пошук на дошці…" label="Пошук на дошці" className="flex-1" />
        <CategoryMultiSelect selectedCategories={selectedCategories} onChange={handleCategoriesChange} />
        <Chip active={mine === '1'} onClick={() => setMine(mine === '1' ? '' : '1')} className="h-11 rounded-control px-4">
          Мої оголошення
        </Chip>
      </div>

      {error && (
        <p role="alert" className="mb-4 rounded-control border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger-fg">
          {error}
        </p>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 @2xl:grid-cols-2 @5xl:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-52 rounded-card" />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <Card padding="none">
          <EmptyState
            icon={StickyNote}
            title={q || selectedCategories.length > 0 || mine ? 'Нічого не знайдено' : 'Дошка поки порожня'}
            description="Додайте перше оголошення — наприклад, збір на футбол чи пошук вокаліста."
            action={
              <Button leftIcon={Plus} onClick={() => setNewOpen(true)}>
                Додати оголошення
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 @2xl:grid-cols-2 @5xl:grid-cols-3">
          {posts.map((p) => (
            <BoardCard
              key={p.id}
              post={p}
              ratingStat={ratingsMap[String(p.id)]}
              isMine={p.ownerId === user.id}
              canDelete={p.ownerId === user.id || user.isStaff}
              online={online.has(p.ownerId)}
              onDelete={() => remove(p.id)}
              onMessage={() => message(p.ownerId)}
            />
          ))}
        </div>
      )}

      <NewPostModal open={newOpen} onClose={() => setNewOpen(false)} onCreated={(post) => setChanges((c) => ({ ...c, added: [post, ...c.added] }))} />
    </>
  )
}