import { GraduationCap, Presentation } from 'lucide-react'
import { RadioGroup } from '@/components/ui'
import { cn } from '@/utils/cn'

export const ACCOUNT_TYPES = [
  { value: 'student', label: 'Студент', icon: GraduationCap },
  { value: 'teacher', label: 'Викладач', icon: Presentation },
]

/** Вибір «Студент / Викладач». `dark` — для темної картки входу й реєстрації. */
export function AccountTypePicker({ value, onChange, dark = false }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className={cn('text-sm font-medium', dark ? 'text-white/85' : 'text-fg')}>Я</span>
      <RadioGroup
        label="Тип акаунта"
        options={ACCOUNT_TYPES}
        value={value}
        onChange={onChange}
        className="grid grid-cols-2 gap-2"
        renderOption={(opt, checked) => (
          <span
            className={cn(
              'flex items-center justify-center gap-2 rounded-control border px-3 py-2.5 text-sm font-semibold transition-colors',
              checked
                ? 'border-primary bg-primary text-white'
                : dark
                  ? 'border-white/15 bg-white/5 text-white/80 hover:bg-white/10'
                  : 'border-line bg-surface text-muted hover:text-fg',
            )}
          >
            <opt.icon className="size-4" aria-hidden />
            {opt.label}
          </span>
        )}
      />
    </div>
  )
}
