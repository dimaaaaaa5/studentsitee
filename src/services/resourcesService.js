import { RESOURCE_TYPES, SUBJECTS } from '@/constants/categories'
import { formatStudyYear } from '@/constants/university'
import { supabase } from '@/lib/supabase'
import { run } from './api'
import { getUserId } from './authService'

export const RESOURCE_SORTS = [
  { value: 'popular', label: 'Популярні' },
  { value: 'rating', label: 'За рейтингом' },
  { value: 'new', label: 'Нові' },
]

export const COURSE_OPTIONS = [
  { value: 'all', label: 'Усі курси' },
  ...[1, 2, 3, 4, 5, 6].map((n) => ({ value: String(n), label: formatStudyYear(n) })),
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
  // public — для всіх (додає адміністрація), private — особистий матеріал автора.
  visibility: r.visibility ?? 'public',
  ownerId: r.created_by ?? undefined,
})

const table = () => supabase.from('resources').select('*')

export const getResources = async () => (await run(table().order('updated_at', { ascending: false }))).map(fromRow)

export async function getResource(id) {
  const rows = await run(table().eq('id', id)).catch(() => [])
  if (!rows[0]) throw new Error('not-found')
  return fromRow(rows[0])
}

export async function getRelatedResources(item, limit = 4) {
  const all = (await getResources()).filter((r) => r.id !== item.id && r.visibility === 'public')
  return [...all.filter((r) => r.subject === item.subject), ...all.filter((r) => r.subject !== item.subject && r.type === item.type)].slice(0, limit)
}

// ---------- додавання й видалення ----------

const FILES = 'resources'
export const MAX_FILE_MB = 50
export const ACCEPTED_FILES = '.pdf,.doc,.docx,.ppt,.pptx,.txt,.jpg,.jpeg,.png'

/**
 * Adds a material. Students can only add private ones (for themselves);
 * staff can also add public ones (for everyone). The database checks the role.
 */
export async function createResource(input, file) {
  const me = getUserId()
  let filePath = null
  if (file) {
    if (file.size > MAX_FILE_MB * 1024 * 1024) throw new Error(`Файл більший за ${MAX_FILE_MB} МБ.`)
    const ext = (file.name.split('.').pop() || 'pdf').toLowerCase().replace(/[^a-z0-9]/g, '')
    filePath = `${input.visibility === 'public' ? 'public' : me}/${crypto.randomUUID()}.${ext}`
    const { error } = await supabase.storage.from(FILES).upload(filePath, file, { contentType: file.type || undefined })
    if (error) throw new Error('Не вдалося завантажити файл. Підходять PDF, Word, PowerPoint, TXT, JPG і PNG.')
  }
  try {
    const row = await run(
      supabase
        .from('resources')
        .insert({
          type: input.type,
          title: input.title.trim(),
          subject: input.subject,
          course: Number(input.course),
          author: input.author.trim(),
          author_info: input.authorInfo.trim(),
          description: input.description.trim(),
          toc: input.toc
            .split('\n')
            .map((t) => t.trim())
            .filter(Boolean),
          url: input.url.trim() || null,
          format: input.format?.trim() || (file ? file.name.split('.').pop().toUpperCase() : input.url.trim() ? 'Онлайн' : null),
          pages: Number(input.pages) > 0 ? Number(input.pages) : null,
          level: input.level?.trim() || null,
          file_path: filePath,
          visibility: input.visibility,
          ...(input.type === 'textbook' && {
            copies_total: Number(input.copiesTotal) || 0,
            copies_available: Math.min(Number(input.copiesAvailable) || 0, Number(input.copiesTotal) || 0),
            shelf: input.shelf.trim() || null,
            format: input.format?.trim() || 'Друковане видання',
          }),
        })
        .select('id')
        .single(),
    )
    return row.id
  } catch (err) {
    if (filePath) await supabase.storage.from(FILES).remove([filePath])
    throw err
  }
}

/** Private: only the author; public: only staff (the database checks it). */
export async function deleteResource(r) {
  const deleted = await run(supabase.from('resources').delete().eq('id', r.id).select('id'))
  if (!deleted.length) throw new Error('Видалити цей матеріал можна лише адміністрації.')
  if (r.filePath) await supabase.storage.from(FILES).remove([r.filePath])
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
  // Якщо до матеріалу завантажено файл — віддаємо справжній файл.
  if (r.filePath) {
    const ext = r.filePath.split('.').pop()
    const { data, error } = await supabase.storage.from(FILES).createSignedUrl(r.filePath, 60, { download: `${toFileName(r.title) || 'material'}.${ext}` })
    if (!error) {
      window.location.assign(data.signedUrl)
      return
    }
  }
  const text = [
    `# ${r.title}`,
    '',
    `${RESOURCE_TYPES[r.type].single} · ${SUBJECTS[r.subject].label} · ${formatStudyYear(r.course)}`,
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
