// Accent tones used across badges, avatars, tiles, list accents and covers.
// Each tone maps to Tailwind classes built from the design tokens.
//  solid    — filled background (letter badges, solid badges, avatars)
//  soft     — tinted background + readable text (soft badges, icon chips)
//  text     — readable colored text
//  bar      — background for accent bars / dots
//  gradient — card cover / tile gradient
export const TONES = {
  primary: {
    solid: 'bg-primary text-white',
    soft: 'bg-primary/15 text-primary-soft-fg',
    text: 'text-primary-soft-fg',
    bar: 'bg-primary',
    gradient: 'from-[#2f4ce0] to-[#6a3fe0]',
  },
  violet: {
    solid: 'bg-violet text-white',
    soft: 'bg-violet/15 text-violet-fg',
    text: 'text-violet-fg',
    bar: 'bg-violet',
    gradient: 'from-[#5b2fd6] to-[#9a4dff]',
  },
  green: {
    solid: 'bg-[#15824e] text-white', // deeper than the accent so white text meets WCAG AA
    soft: 'bg-green/15 text-green-fg',
    text: 'text-green-fg',
    bar: 'bg-green',
    gradient: 'from-[#0f8a63] to-[#2a8fd6]',
  },
  orange: {
    solid: 'bg-[#c2560c] text-white',
    soft: 'bg-orange/15 text-orange-fg',
    text: 'text-orange-fg',
    bar: 'bg-orange',
    gradient: 'from-[#c2560f] to-[#e0a21f]',
  },
  amber: {
    solid: 'bg-amber text-[#2a1d00]',
    soft: 'bg-amber/15 text-amber-fg',
    text: 'text-amber-fg',
    bar: 'bg-amber',
    gradient: 'from-[#c99a12] to-[#f0c040]',
  },
  pink: {
    solid: 'bg-[#c42a68] text-white',
    soft: 'bg-pink/15 text-pink-fg',
    text: 'text-pink-fg',
    bar: 'bg-pink',
    gradient: 'from-[#8a2a6e] to-[#e0407f]',
  },
  cyan: {
    solid: 'bg-[#13789f] text-white',
    soft: 'bg-cyan/15 text-cyan-fg',
    text: 'text-cyan-fg',
    bar: 'bg-cyan',
    gradient: 'from-[#1f6aa8] to-[#2cc0d6]',
  },
  danger: {
    solid: 'bg-danger text-white',
    soft: 'bg-danger/15 text-danger-fg',
    text: 'text-danger-fg',
    bar: 'bg-danger',
    gradient: 'from-[#a3222b] to-[#ef4444]',
  },
  neutral: {
    solid: 'bg-surface-3 text-fg',
    soft: 'bg-surface-2 text-muted',
    text: 'text-muted',
    bar: 'bg-line-strong',
    gradient: 'from-surface-2 to-surface-3',
  },
}

export const TONE_NAMES = Object.keys(TONES)
export const tone = (name) => TONES[name] ?? TONES.primary

// Human-readable colour names (labels for colour pickers).
export const TONE_LABELS = {
  primary: 'Синій',
  violet: 'Фіолетовий',
  cyan: 'Блакитний',
  green: 'Зелений',
  amber: 'Жовтий',
  orange: 'Помаранчевий',
  pink: 'Рожевий',
}
