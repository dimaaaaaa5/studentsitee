import { RESOURCE_TYPES, SUBJECTS } from '@/constants/categories'
import { supabase } from '@/lib/supabase'
import { run } from './api'

export const RESOURCE_SORTS = [
  { value: 'popular', label: 'Популярні' },
  { value: 'rating', label: 'За рейтингом' },
  { value: 'new', label: 'Нові' },
]

export const COURSE_OPTIONS = [
  { value: 'all', label: 'Усі курси' },
  ...[1, 2, 3, 4].map((n) => ({ value: String(n), label: `${n} курс` })),
]

const fromRow = (r) => ({
  id: r.id,
  type: r.type,
  title: r.title,
  subject: r.subject,
  course: r.course,
  author: r.author,
  authorInfo: r.author_info,
  description: r.description,
  toc: r.toc ?? [],
  pages: r.pages ?? undefined,
  format: r.format ?? undefined,
  level: r.level ?? undefined,
  url: r.url ?? undefined,
  filePath: r.file_path ?? undefined,
  downloads: r.downloads,
  rating: r.rating == null ? 0 : Number(r.rating),
  // Підручники мають примірники в бібліотеці.
  copies: r.type === 'textbook' || r.copies_total != null ? { total: r.copies_total ?? 0, available: r.copies_available ?? 0 } : undefined,
  shelf: r.shelf ?? undefined,
  updatedAt: r.updated_at,
})

const table = () => supabase.from('resources').select('*')

export const getResources = async () => (await run(table().order('updated_at', { ascending: false }))).map(fromRow)

export async function getResource(id) {
  const rows = await run(table().eq('id', id)).catch(() => [])
  if (!rows[0]) throw new Error('not-found')
  return fromRow(rows[0])
}

export async function getRelatedResources(item, limit = 4) {
  const all = (await getResources()).filter((r) => r.id !== item.id)
  return [...all.filter((r) => r.subject === item.subject), ...all.filter((r) => r.subject !== item.subject && r.type === item.type)].slice(0, limit)
}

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
 * Download for notes / methodicals: the PDF from storage, or (if there is no file yet)
 * a Markdown outline generated from the resource data.
 */
export async function downloadOutline(r) {
  // Якщо персонал завантажив PDF у сховище — віддаємо справжній файл.
  if (r.filePath) {
    const { data, error } = await supabase.storage.from('resources').createSignedUrl(r.filePath, 60, { download: `${toFileName(r.title)}.pdf` })
    if (!error) {
      window.location.assign(data.signedUrl)
      return
    }
  }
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
