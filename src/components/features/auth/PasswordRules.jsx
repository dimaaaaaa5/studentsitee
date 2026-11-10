import { Check, X } from 'lucide-react'
import { PASSWORD_RULES } from '@/services/authService'
import { cn } from '@/utils/cn'

/** Live checklist of password requirements. */
export function PasswordRules({ password }) {
  return (
    <ul className="grid gap-1 text-xs sm:grid-cols-3" aria-label="Вимоги до пароля">
      {PASSWORD_RULES.map((r) => {
        const ok = r.test(password)
        return (
          <li key={r.id} className={cn('flex items-center gap-1.5 transition-colors', ok ? 'text-success' : 'text-white/55')}>
            {ok ? <Check className="size-3.5" aria-hidden /> : <X className="size-3.5" aria-hidden />}
            <span>
              {r.label}
              <span className="sr-only">{ok ? ' — виконано' : ' — не виконано'}</span>
            </span>
          </li>
        )
      })}
    </ul>
  )
}
