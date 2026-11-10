import { Check } from 'lucide-react'
import { RadioGroup } from '@/components/ui'
import { TONE_LABELS, tone as getTone } from '@/constants/theme'
import { cn } from '@/utils/cn'

/** Colour swatches (avatar colour, project cover). `variant`: "solid" circles or "gradient". */
export function ToneSwatchPicker({ label, value, onChange, tones = Object.keys(TONE_LABELS), variant = 'solid' }) {
  return (
    <RadioGroup
      label={label}
      value={value}
      onChange={onChange}
      className="flex flex-wrap gap-2"
      optionClassName="rounded-full"
      options={tones.map((t) => ({ value: t, ariaLabel: TONE_LABELS[t] ?? t }))}
      renderOption={(opt, checked) => (
        <span
          title={TONE_LABELS[opt.value]}
          className={cn(
            'flex size-9 items-center justify-center rounded-full text-white transition-transform hover:scale-110',
            variant === 'gradient' ? cn('bg-gradient-to-br', getTone(opt.value).gradient) : getTone(opt.value).solid,
            checked && 'ring-2 ring-fg ring-offset-2 ring-offset-surface',
          )}
        >
          {checked && <Check className="size-4" aria-hidden />}
        </span>
      )}
    />
  )
}
