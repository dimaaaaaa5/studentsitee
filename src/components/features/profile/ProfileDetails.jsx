import { Building2, GraduationCap, Layers, Send, Users } from 'lucide-react'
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

/** Faculty, department, year, group, contact + skills and interests. */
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
            showContact && p.telegram && { icon: Send, label: `Telegram: ${p.telegram}` },
          ]}
        />
      </Card>
      <TagSection title="Навички" items={p.skills} tone="primary" empty="Навички ще не додано." />
      <TagSection title="Інтереси" items={p.interests} tone="violet" empty="Інтереси ще не додано." />
    </div>
  )
}
