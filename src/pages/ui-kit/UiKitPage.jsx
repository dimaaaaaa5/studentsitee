import { useState } from 'react'
import {
  ArrowRight,
  Bell,
  CalendarDays,
  Filter,
  Pencil,
  Plus,
  Search,
  Send,
  Settings,
  Share2,
  Trash2,
} from 'lucide-react'
import { PageHeader } from '@/components/layout'
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  ChipGroup,
  Dropdown,
  DropdownItem,
  DropdownSeparator,
  EmptyState,
  IconButton,
  Input,
  Modal,
  PageLoader,
  Select,
  Skeleton,
  SkeletonCard,
  Spinner,
  Textarea,
} from '@/components/ui'

const CATEGORIES = ['Усі', 'Навчання', 'Стипендії та гранти', 'Події', 'Робота', 'Гуртожитки', 'Бібліотека'].map(
  (label) => ({ value: label, label }),
)
const SORT_OPTIONS = [
  { value: 'new', label: 'Нові' },
  { value: 'popular', label: 'Популярні' },
  { value: 'old', label: 'Старі' },
]
const PERIOD_OPTIONS = [
  { value: '7', label: '7 днів' },
  { value: '30', label: '30 днів' },
  { value: '365', label: 'Рік' },
]
const SWATCHES = [
  ['bg', 'bg-bg'],
  ['surface', 'bg-surface'],
  ['surface-2', 'bg-surface-2'],
  ['line', 'bg-line'],
  ['primary', 'bg-primary'],
  ['violet', 'bg-violet'],
  ['green', 'bg-green'],
  ['orange', 'bg-orange'],
  ['amber', 'bg-amber'],
  ['pink', 'bg-pink'],
  ['cyan', 'bg-cyan'],
  ['danger', 'bg-danger'],
]
const TONES = ['primary', 'violet', 'green', 'orange', 'amber', 'pink', 'cyan', 'neutral']

function Section({ title, children }) {
  return (
    <Card>
      <CardHeader className="mb-5">
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      {children}
    </Card>
  )
}

const Row = ({ children }) => <div className="flex flex-wrap items-center gap-3">{children}</div>

/** Living style guide for the design system (dev reference, not linked from the sidebar). */
export default function UiKitPage() {
  const [category, setCategory] = useState('Усі')
  const [sort, setSort] = useState('new')
  const [period, setPeriod] = useState('30')
  const [modalOpen, setModalOpen] = useState(false)

  return (
    <>
      <PageHeader title="UI Kit" description="Дизайн-система LP Community: токени та базові компоненти." />

      <div className="grid gap-5">
        <Section title="Кольори">
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
            {SWATCHES.map(([name, cls]) => (
              <div key={name} className="flex flex-col gap-2">
                <div className={`h-14 rounded-control border border-line ${cls}`} />
                <span className="text-meta text-muted">{name}</span>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Типографіка">
          <div className="space-y-3">
            <p className="text-display">Display 48</p>
            <p className="text-title">Title 30 — Оголошення</p>
            <p className="text-heading">Heading 20 — Підручники ФЕМ у бібліотеці</p>
            <p>Body 16 — Надійшли нові підручники та методички для першокурсників.</p>
            <p className="text-sm text-muted">Small muted 14 — Однодумці за інтересами</p>
            <p className="text-meta text-link">Meta 13 — 14 жовт. · 12,4k переглядів</p>
          </div>
        </Section>

        <Section title="Кнопки">
          <div className="space-y-4">
            <Row>
              <Button>Надіслати код</Button>
              <Button variant="secondary">Сьогодні</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="soft">Soft</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="danger" leftIcon={Trash2}>
                Видалити
              </Button>
              <Button variant="link">Увійти</Button>
            </Row>
            <Row>
              <Button size="sm" leftIcon={Plus}>
                Подія
              </Button>
              <Button size="md" rightIcon={ArrowRight}>
                Medium
              </Button>
              <Button size="lg" leftIcon={Send}>
                Large
              </Button>
              <Button loading>Завантаження</Button>
              <Button disabled>Disabled</Button>
            </Row>
            <Row>
              <IconButton icon={Bell} label="Сповіщення" dot />
              <IconButton icon={Settings} label="Налаштування" />
              <IconButton icon={Pencil} label="Редагувати" variant="ghost" />
              <IconButton icon={Plus} label="Додати" variant="primary" />
            </Row>
          </div>
        </Section>

        <Section title="Поля вводу">
          <div className="grid gap-4 md:grid-cols-2">
            <Input label="Корпоративна пошта" placeholder="student@lpnu.ua" hint="Тільки адреси @lpnu.ua" />
            <Input label="З помилкою" defaultValue="student@gmail.com" error="Використайте пошту @lpnu.ua" />
            <Input leftIcon={Search} placeholder="Пошук за назвою або ключовим словом…" />
            <Input disabled placeholder="Недоступне поле" />
            <Textarea label="Відгуки та ідеї" placeholder="Напишіть вашу ідею…" className="md:col-span-2" />
          </div>
        </Section>

        <Section title="Фільтри та випадаючі списки">
          <div className="space-y-4">
            <div className="flex flex-col gap-3 lg:flex-row">
              <Input leftIcon={Search} placeholder="Пошук…" className="flex-1" />
              <Row>
                <Select label="Сортування" options={SORT_OPTIONS} value={sort} onChange={setSort} />
                <Select label="Період" options={PERIOD_OPTIONS} value={period} onChange={setPeriod} />
                <Button leftIcon={Filter}>Фільтри</Button>
              </Row>
            </div>
            <ChipGroup label="Категорії" options={CATEGORIES} value={category} onChange={setCategory} />
            <Dropdown trigger={(props) => <Button {...props} variant="secondary">Меню дій</Button>}>
              {({ close }) => (
                <>
                  <DropdownItem icon={Pencil} onSelect={close}>
                    Редагувати
                  </DropdownItem>
                  <DropdownItem icon={Share2} onSelect={close}>
                    Поділитися
                  </DropdownItem>
                  <DropdownSeparator />
                  <DropdownItem icon={Trash2} danger onSelect={close}>
                    Видалити
                  </DropdownItem>
                </>
              )}
            </Dropdown>
          </div>
        </Section>

        <Section title="Бейджі та аватари">
          <div className="space-y-4">
            <Row>
              {TONES.map((tone) => (
                <Badge key={tone} tone={tone}>
                  {tone}
                </Badge>
              ))}
            </Row>
            <Row>
              {TONES.map((tone) => (
                <Badge key={tone} tone={tone} variant="solid">
                  {tone}
                </Badge>
              ))}
            </Row>
            <Row>
              <Badge variant="outline">Outline</Badge>
              <Badge tone="green" dot>
                Онлайн
              </Badge>
              <Badge tone="primary" variant="solid" icon={CalendarDays}>
                12:30
              </Badge>
              <div className="rounded-control bg-hero p-3">
                <Badge variant="overlay">Бібліотека</Badge>
              </div>
            </Row>
            <Row>
              <Avatar name="Дмитро Андрушков" tone="violet" size="xs" />
              <Avatar name="Дмитро Андрушков" tone="violet" size="sm" />
              <Avatar name="Дмитро Андрушков" tone="violet" size="md" status="online" />
              <Avatar name="Олена Коваль" size="lg" />
              <Avatar name="Іван Петренко" size="xl" status="offline" />
            </Row>
          </div>
        </Section>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          <Card interactive>
            <Badge tone="violet">Проєкти</Badge>
            <CardTitle className="mt-3">Interactive card</CardTitle>
            <CardDescription className="mt-2">Підйом і світіння при наведенні — для клікабельних карток.</CardDescription>
            <CardFooter>
              <span className="text-meta text-link">1,2k учасників · Проєкти</span>
            </CardFooter>
          </Card>
          <SkeletonCard />
          <Card className="space-y-3">
            <CardTitle>Стани завантаження</CardTitle>
            <Row>
              <Spinner size="sm" />
              <Spinner />
              <Spinner size="lg" className="text-primary" />
            </Row>
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
            <PageLoader className="min-h-0 py-4" />
          </Card>
        </div>

        <Section title="Порожній стан та модальне вікно">
          <div className="grid gap-5 md:grid-cols-2">
            <div className="rounded-card border border-dashed border-line">
              <EmptyState
                icon={Search}
                title="Нічого не знайдено"
                description="Спробуйте змінити фільтри або ключові слова."
                action={<Button variant="secondary">Скинути фільтри</Button>}
              />
            </div>
            <div className="flex items-center justify-center rounded-card border border-dashed border-line p-8">
              <Button leftIcon={Plus} onClick={() => setModalOpen(true)}>
                Відкрити модальне вікно
              </Button>
            </div>
          </div>
        </Section>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Нова подія"
        description="Додайте подію до календаря спільноти."
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Скасувати
            </Button>
            <Button onClick={() => setModalOpen(false)}>Створити</Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <Input label="Назва" placeholder="Відкрита лекція про ШІ" data-autofocus />
          <Input label="Місце" placeholder="Головний корпус, ауд. 210" />
          <Textarea label="Опис" rows={3} />
        </div>
      </Modal>
    </>
  )
}
