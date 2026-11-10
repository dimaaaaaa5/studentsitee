import { EyeOff, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui'
import { aliasLabel } from '@/services/anonymousService'
import { AnonAvatar } from './AnonAvatar'

/** "Who am I here?" — the pseudonym others see and what stays hidden. */
export function AnonIdentityCard({ alias, onChangeAlias }) {
  return (
    <section aria-label="Ваша анонімна особа" className="rounded-card border border-violet/35 bg-gradient-to-br from-violet/20 to-surface p-4">
      <div className="flex items-center gap-3">
        <AnonAvatar tone={alias.tone} size="lg" label={`Ваш псевдонім: ${aliasLabel(alias)}`} />
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-wide text-violet-fg uppercase">Ви в анонімному чаті як</p>
          <p className="truncate text-lg font-bold">{aliasLabel(alias)}</p>
        </div>
      </div>
      <p className="mt-3 flex gap-2 text-sm text-muted">
        <EyeOff className="mt-0.5 size-4 shrink-0" aria-hidden />
        Співрозмовники бачать лише цей псевдонім. Ваше ім’я, пошта, фото та профіль не показуються.
      </p>
      <Button size="sm" variant="ghost" leftIcon={RefreshCw} onClick={onChangeAlias} className="mt-2 -ml-2">
        Новий псевдонім
      </Button>
      <p className="text-xs text-subtle">Діє для нових розмов.</p>
    </section>
  )
}
