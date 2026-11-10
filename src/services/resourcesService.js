import { RESOURCE_TYPES, SUBJECTS } from '@/constants/categories'
import { RESOURCES } from '@/data/resources'
import { respond } from './api'

export const RESOURCE_SORTS = [
  { value: 'popular', label: 'Популярні' },
  { value: 'rating', label: 'За рейтингом' },
  { value: 'new', label: 'Нові' },
]

export const COURSE_OPTIONS = [
  { value: 'all', label: 'Усі курси' },
  ...[1, 2, 3, 4].map((n) => ({ value: String(n), label: `${n} курс` })),
]

export const getResources = () => respond(RESOURCES)

export async function getResource(id) {
  const item = RESOURCES.find((r) => r.id === id)
  if (!item) throw new Error('not-found')
  return respond(item, 250)
}

export const getRelatedResources = (item, limit = 4) =>
  respond(
    RESOURCES.filter((r) => r.id !== item.id && r.subject === item.subject)
      .concat(RESOURCES.filter((r) => r.id !== item.id && r.subject !== item.subject && r.type === item.type))
      .slice(0, limit),
    200,
  )

const popularity = (r) => r.downloads ?? (r.copies ? r.copies.total * 100 : 1500)

export function filterResources(list, { q = '', type = 'all', subject = 'all', course = 'all', sort = 'popular', onlySaved = false, savedIds = [] }) {
  const query = q.trim().toLowerCase()
  const result = list.filter(
    (r) =>
      (type === 'all' || r.type === type) &&
      (subject === 'all' || r.subject === subject) &&
      (course === 'all' || r.course === Number(course)) &&
      (!onlySaved || savedIds.includes(r.id)) &&
      (!query || [r.title, r.description, r.author, ...r.toc].some((f) => f.toLowerCase().includes(query))),
  )
  const sorters = {
    popular: (a, b) => popularity(b) - popularity(a),
    rating: (a, b) => b.rating - a.rating,
    new: (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt),
  }
  return result.sort(sorters[sort] ?? sorters.popular)
}

// Ukrainian → Latin transliteration so downloaded file names work in every browser.
const TRANSLIT = { а: 'a', б: 'b', в: 'v', г: 'h', ґ: 'g', д: 'd', е: 'e', є: 'ie', ж: 'zh', з: 'z', и: 'y', і: 'i', ї: 'i', й: 'i', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch', ь: '', ю: 'iu', я: 'ia' }
const toFileName = (title) =>
  [...title.toLowerCase()]
    .map((ch) => TRANSLIT[ch] ?? ch)
    .join('')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

/**
 * Download for notes / methodicals. The mock has no real PDFs, so the file is a Markdown
 * outline generated from the resource data — honest about what it is.
 */
export function downloadOutline(r) {
  const text = [
    `# ${r.title}`,
    '',
    `${RESOURCE_TYPES[r.type].single} · ${SUBJECTS[r.subject].label} · ${r.course} курс`,
    `Автор: ${r.author} (${r.authorInfo})`,
    '',
    r.description,
    '',
    '## Зміст',
    ...r.toc.map((t, i) => `${i + 1}. ${t}`),
    '',
    '— Завантажено з LP Community',
  ].join('\n')
  const url = URL.createObjectURL(new Blob([text], { type: 'text/markdown;charset=utf-8' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: `${toFileName(r.title)}.md` })
  document.body.append(a)
  a.click()
  a.remove()
  // Release the blob only after the browser has started the download.
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
