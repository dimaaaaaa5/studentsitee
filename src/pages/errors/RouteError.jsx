import { AlertTriangle } from 'lucide-react'
import { isRouteErrorResponse, useRouteError } from 'react-router-dom'
import { Button, EmptyState } from '@/components/ui'

/** Top-level error boundary for the router. */
export default function RouteError() {
  const error = useRouteError()
  const message = isRouteErrorResponse(error) ? `${error.status} ${error.statusText}` : error?.message

  if (import.meta.env.DEV) console.error(error)

  return (
    <div className="flex min-h-dvh items-center justify-center p-6">
      <EmptyState
        icon={AlertTriangle}
        title="Щось пішло не так"
        description={message || 'Сталася неочікувана помилка. Спробуйте оновити сторінку.'}
        action={<Button onClick={() => window.location.assign('/')}>Оновити</Button>}
      />
    </div>
  )
}
