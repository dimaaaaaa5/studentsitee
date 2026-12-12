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

// Латиниця → українська для імен з корпоративної пошти (зворотна транслітерація КМУ 2010).
const MULTI = [
  // м'який знак, якого немає в латиниці: Ольга, Ковальський, Іваницька
  ['olh', 'ольг'], ['lsk', 'льськ'], ['tsk', 'цьк'],
  ['shch', 'щ'], ['zgh', 'зг'], ['zh', 'ж'], ['kh', 'х'], ['ts', 'ц'], ['ch', 'ч'], ['sh', 'ш'],
  ['yu', 'ю'], ['ya', 'я'], ['ye', 'є'], ['iu', 'ю'], ['ia', 'я'], ['ie', 'є'],
]
const SINGLE = { a: 'а', b: 'б', c: 'ц', d: 'д', e: 'е', f: 'ф', g: 'г', h: 'г', i: 'і', j: 'й', k: 'к', l: 'л', m: 'м', n: 'н', o: 'о', p: 'п', q: 'к', r: 'р', s: 'с', t: 'т', u: 'у', v: 'в', w: 'в', x: 'кс', y: 'и', z: 'з' }

function latinToUkrainian(word) {
  let w = word.toLowerCase().replace(/[^a-z]/g, '')
  // Типові закінчення: Кравець, Шевченко, Ковальський, Андрій.
  const endings = [
    [/ets$/, 'ець'],
    [/lsky[iy]$/, 'льський'],
    [/tsky[iy]$/, 'цький'],
    [/sky[iy]$|skiy$/, 'ський'],
    [/yi$/, 'ий'],
    [/ii$|iy$/, 'ій'],
  ]
  let tail = ''
  const ending = endings.find(([re]) => re.test(w))
  if (ending) {
    tail = ending[1]
    w = w.replace(ending[0], '')
  }
  const vowel = (ch) => Boolean(ch) && 'aeiouy'.includes(ch)
  let out = ''
  for (let i = 0; i < w.length; ) {
    const multi = MULTI.find(([lat]) => w.startsWith(lat, i))
    if (multi) {
      out += multi[1]
      i += multi[0].length
    } else if (w.startsWith('yi', i)) {
      out += 'ї' // Київ, Їжакевич
      i += 2
    } else if (w[i] === 'i' && vowel(w[i - 1]) && !vowel(w[i + 1])) {
      out += 'й' // Бойко, Олійник
      i += 1
    } else {
      out += SINGLE[w[i]] ?? ''
      i += 1
    }
  }
  const result = out + tail
  return result.charAt(0).toUpperCase() + result.slice(1)
}

/**
 * Ім'я та прізвище з корпоративної пошти: «mykola.kravets.ir.2026@lpnu.ua» → Микола Кравець.
 * Транслітерація приблизна — студент може виправити ім'я в профілі.
 */
export function nameFromEmail(email = '') {
  const [first = '', last = ''] = email.split('@')[0].split('.')
  return { firstName: latinToUkrainian(first), lastName: latinToUkrainian(last) }
}
