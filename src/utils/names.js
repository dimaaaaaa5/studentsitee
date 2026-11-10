/**
 * Approximate Ukrainian vocative for greetings ("Привіт, Дмитре!").
 * Covers the common first-name endings; falls back to the name itself.
 */
export function toVocative(name = '') {
  const n = name.trim()
  if (n.length < 3) return n
  const rules = [
    [/ія$/, 'іє'], // Марія → Маріє
    [/ля$/, 'ле'], // Оля → Оле
    [/я$/, 'е'], // Наталя → Натале
    [/о$/, 'е'], // Дмитро → Дмитре, Петро → Петре
    [/а$/, 'о'], // Олена → Олено, Марта → Марто
    [/ій$/, 'ію'], // Андрій → Андрію
    [/й$/, 'ю'], // Олексій handled above
    [/ь$/, 'ю'], // Василь → Василю
    [/(ар|ор|ір)$/, '$1е'], // Назар → Назаре, Ігор → Ігоре
  ]
  for (const [re, rep] of rules) if (re.test(n)) return n.replace(re, rep)
  return /[бвгґджзклмнпрстфхцчшщ]$/i.test(n) ? `${n}е` : n // Іван → Іване, Максим → Максиме
}
