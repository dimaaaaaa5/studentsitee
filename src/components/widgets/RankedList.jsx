import { Link } from 'react-router-dom'
import { Card } from '@/components/ui'

/** Title + rows of "label ……… count" links ("Популярні теми"). */
export function RankedList({ title, items, empty }) {
  return (
    <Card as="section" aria-label={title} className="p-5">
      <h2 className="mb-3 text-heading">{title}</h2>
      {items.length === 0 && empty && <p className="text-sm text-muted">{empty}</p>}
      <ol className="-mx-2 flex flex-col">
        {items.map((item) => (
          <li key={item.id}>
            <Link
              to={item.to}
              className="flex items-center justify-between gap-3 rounded-control px-2 py-2 font-semibold transition-colors hover:bg-surface-2 hover:text-link"
            >
              <span className="truncate">{item.label}</span>
              <span className="font-bold text-link tabular-nums">{item.count}</span>
            </Link>
          </li>
        ))}
      </ol>
    </Card>
  )
}
