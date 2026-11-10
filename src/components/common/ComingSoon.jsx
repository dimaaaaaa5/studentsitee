import { Construction } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/layout'
import { Button, Card, EmptyState } from '@/components/ui'

/** Placeholder for sections that will be implemented in later stages. */
export function ComingSoon({ title, description, icon = Construction }) {
  return (
    <>
      <PageHeader title={title} description={description} />
      <Card padding="none">
        <EmptyState
          icon={icon}
          title="Розділ у розробці"
          description="Цей розділ з’явиться на наступних етапах розробки LP Community."
          action={
            <Button as={Link} to="/" variant="secondary">
              На головну
            </Button>
          }
        />
      </Card>
    </>
  )
}
