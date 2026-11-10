/** 12400 → "12,4k", 356 → "356" (matches template meta lines). */
export function formatCount(value) {
  if (value < 1000) return String(value)
  const k = value / 1000
  const rounded = k >= 100 ? Math.round(k).toString() : k.toFixed(1).replace(/\.0$/, '').replace('.', ',')
  return `${rounded}k`
}

/** "Дмитро Андрушков" → "ДА" */
export function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

/** Ukrainian plural: plural(5, ['учасник', 'учасники', 'учасників']) → "учасників". */
export function plural(n, [one, few, many]) {
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return one
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return few
  return many
}

const uah = new Intl.NumberFormat('uk-UA')

/** 9500 → "9 500 ₴", 0 → "Безкоштовно", services → "300 ₴/год", "від 400 ₴". */
export function formatPrice({ price, priceUnit, priceFrom }) {
  if (price === 0) return 'Безкоштовно'
  return `${priceFrom ? 'від ' : ''}${uah.format(price)} ₴${priceUnit ? `/${priceUnit}` : ''}`
}
