import { AtSign, Building2, GraduationCap, Layers, Mail, Phone, Send, Users } from 'lucide-react'
import { Badge, Card } from '@/components/ui'
import { MetaList } from '@/components/widgets/MetaList'
import { formatStudyYear, getDepartmentName, getInstitute } from '@/constants/university'

function TagSection({ title, items, tone, empty }) {
  return (
    <Card as="section" aria-label={title} className="p-6">
      <h2 className="mb-3 text-heading">{title}</h2>
      {items?.length ? (
        <ul className="flex flex-wrap gap-2">
          {items.map((t) => (
            <li key={t}>
              <Badge tone={tone} size="lg">
                {t}
              </Badge>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted">{empty}</p>
      )}
    </Card>
  )
}

function ContactsCard({ profile: p }) {
  const items = [
    { icon: Mail, label: 'Корпоративна пошта', value: p.email, href: `mailto:${p.email}` },
    p.telegram && { icon: Send, label: 'Telegram', value: p.telegram, href: `https://t.me/${p.telegram.slice(1)}` },
    p.phone && { icon: Phone, label: 'Телефон', value: p.phone, href: `tel:${p.phone.replace(/[^+\d]/g, '')}` },
    p.contactEmail && { icon: AtSign, label: 'Пошта', value: p.contactEmail, href: `mailto:${p.contactEmail}` },
  ].filter(Boolean)
  return (
    <Card as="section" aria-label="Контакти" className="p-6 @2xl:col-span-2">
      <h2 className="mb-3 text-heading">Контакти</h2>
      <ul className="grid gap-3 sm:grid-cols-2">
        {items.map(({ icon: Icon, label, value, href }) => (
          <li key={label} className="flex min-w-0 items-center gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-control bg-surface-2 text-link">
              <Icon className="size-4" aria-hidden />
            </span>
            <span className="min-w-0">
              <span className="block text-xs text-muted">{label}</span>
              <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="block truncate font-medium hover:underline">
                {value}
              </a>
            </span>
          </li>
        ))}
      </ul>
    </Card>
  )
}

/** Faculty, department, year, group, contacts + skills and interests. */
export function ProfileDetails({ profile: p, showContact = true }) {
  const institute = getInstitute(p.institute)
  const department = getDepartmentName(p.institute, p.department)
  return (
    <div className="grid gap-5 @2xl:grid-cols-2">
      <Card as="section" aria-label="Навчання" className="p-6 @2xl:col-span-2">
        <h2 className="mb-3 text-heading">Навчання</h2>
        <MetaList
          items={[
            institute && { icon: Building2, label: `${institute.short} — ${institute.name}` },
            { icon: Layers, label: department ? `Кафедра ${department.toLowerCase()}` : 'Кафедру не вказано' },
            { icon: GraduationCap, label: `${formatStudyYear(p.year)}${p.specialty ? `, ${p.specialty}` : ''}` },
            p.group && { icon: Users, label: `Група ${p.group}` },
          ]}
        />
      </Card>
      {showContact && <ContactsCard profile={p} />}
      <TagSection title="Навички" items={p.skills} tone="primary" empty="Навички ще не додано." />
      <TagSection title="Інтереси" items={p.interests} tone="violet" empty="Інтереси ще не додано." />
    </div>
  )
}
