import { useState } from 'react'
import { TONE_NAMES, TONES } from '@/constants/theme'
import { cn } from '@/utils/cn'
import { getInitials } from '@/utils/format'

const SIZES = {
  xs: 'size-7 text-[0.625rem]',
  sm: 'size-9 text-xs',
  md: 'size-11 text-sm',
  lg: 'size-14 text-lg',
  xl: 'size-20 text-2xl',
}

const AUTO_TONES = TONE_NAMES.filter((t) => !['neutral', 'danger', 'amber'].includes(t))

function toneFromName(name = '') {
  let hash = 0
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) | 0
  return AUTO_TONES[Math.abs(hash) % AUTO_TONES.length]
}

/** Round avatar: image if available, otherwise colored initials ("ДА"). */
export function Avatar({ name = '', src, size = 'md', tone, status, className }) {
  const [failedSrc, setFailedSrc] = useState(null)
  const showImage = src && src !== failedSrc
  const resolvedTone = tone ?? toneFromName(name)

  return (
    <span className={cn('relative inline-flex shrink-0', className)}>
      <span
        className={cn(
          'inline-flex size-full items-center justify-center overflow-hidden rounded-full font-bold tracking-wide',
          SIZES[size],
          !showImage && TONES[resolvedTone].solid,
        )}
        role="img"
        aria-label={name}
      >
        {showImage ? (
          <img src={src} alt="" className="size-full object-cover" onError={() => setFailedSrc(src)} />
        ) : (
          getInitials(name)
        )}
      </span>
      {status && (
        <span
          className={cn(
            'absolute right-0 bottom-0 size-3 rounded-full ring-2 ring-surface',
            status === 'online' ? 'bg-success' : 'bg-subtle',
          )}
          role="img"
          aria-label={status === 'online' ? 'В мережі' : 'Не в мережі'}
        />
      )}
    </span>
  )
}
