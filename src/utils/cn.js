import { clsx } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

// Teach tailwind-merge about our custom design tokens so that conflicting
// classes (e.g. `text-muted` vs `text-fg`, `rounded-card` vs `rounded-xl`) resolve correctly.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      color: [
        'bg', 'bg-elevated', 'surface', 'surface-2', 'surface-3', 'field', 'line', 'line-strong',
        'fg', 'muted', 'subtle', 'overlay', 'link', 'primary', 'primary-hover', 'primary-active',
        'primary-fg', 'primary-soft-fg', 'violet-fg', 'green-fg', 'orange-fg', 'amber-fg', 'pink-fg', 'cyan-fg', 'danger-fg', 'violet', 'green', 'orange', 'amber', 'pink', 'cyan', 'danger', 'success', 'warning',
      ],
      radius: ['control', 'card', 'panel'],
      shadow: ['card', 'pop', 'glow'],
      text: ['display', 'title', 'heading', 'meta'],
      spacing: ['header', 'sidebar', 'sidebar-collapsed', 'bottom-nav', 'aside', 'content'],
    },
  },
})

/** Merge class names with Tailwind conflict resolution. */
export function cn(...inputs) {
  return twMerge(clsx(inputs))
}
