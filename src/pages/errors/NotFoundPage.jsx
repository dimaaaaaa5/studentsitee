import { SearchX } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button, Card, EmptyState } from '@/components/ui'

export default function NotFoundPage() {
  return (
    <Card padding="none">
      <EmptyState
        icon={SearchX}
        title="Сторінку не знайдено"
        description="Можливо, посилання застаріло або сторінку було переміщено."
        action={
          <Button as={Link} to="/">
            На головну
          </Button>
        }
      />
    </Card>
  )
}
