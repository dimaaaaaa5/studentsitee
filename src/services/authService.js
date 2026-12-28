/**
 * Authentication and the student's own profile — Supabase Auth + table `profiles`.
 *
 * Registration and password reset use a 6-digit code from the e-mail
 * (signInWithOtp → verifyOtp). The code is sent by Supabase: the e-mail templates must
 * contain {{ .Token }} (see supabase/README.md).
 */
import { supabase, setRememberMe } from '@/lib/supabase'
import { studyFromEmail } from '@/constants/university'
import { nameFromEmail, toVocative } from '@/utils/names'
import { resetRemoteStores } from './createStore'

const CODE_TTL_MS = 10 * 60_000

export const LPNU_EMAIL_RE = /^[a-z0-9._%+-]+@lpnu\.ua$/i

export class AuthError extends Error {
  constructor(code, message) {
    super(message)
    this.code = code
  }
}

/** Password rules shown live in the UI. */
export const PASSWORD_RULES = [
  { id: 'length', label: 'Щонайменше 8 символів', test: (p) => p.length >= 8 },
  { id: 'letter', label: 'Містить літеру', test: (p) => /\p{L}/u.test(p) },
  { id: 'digit', label: 'Містить цифру', test: (p) => /\d/.test(p) },
]
export const isPasswordValid = (p) => PASSWORD_RULES.every((r) => r.test(p))

export const normalizeEmail = (email) => email.trim().toLowerCase()

export function validateUniversityEmail(email) {
  const e = normalizeEmail(email)
  if (!e) return 'Введіть корпоративну пошту.'
  if (!e.includes('@')) return 'Неправильний формат пошти.'
  if (!e.endsWith('@lpnu.ua')) return 'Використайте університетську пошту @lpnu.ua.'
  if (!LPNU_EMAIL_RE.test(e)) return 'Неправильний формат пошти.'
  return null
}

// ---------- current user ----------

let currentUserId = null

/** Id of the signed-in student (null when signed out). */
export const getUserId = () => currentUserId

export function requireUserId() {
  if (!currentUserId) throw new AuthError('no-session', 'Потрібно увійти.')
  return currentUserId
}

export const PROFILE_COLUMNS =
  'id, email, first_name, last_name, institute, department, year, specialty, group_code, bio, skills, interests, telegram, phone, contact_email, avatar_tone, avatar_url, role, account_type, blocked_at, blocked_reason, created_at'

/** Database row → the shape the pages use. */
export function toProfile(p) {
  if (!p) return null
  // Якщо ім'я ще не заповнене — беремо його з корпоративної пошти.
  const fromEmail = nameFromEmail(p.email)
  const firstName = p.first_name || fromEmail.firstName
  const lastName = p.last_name || fromEmail.lastName
  return {
    id: p.id,
    email: p.email,
    createdAt: p.created_at,
    firstName,
    lastName,
    institute: p.institute,
    department: p.department,
    year: p.year,
    specialty: p.specialty,
    group: p.group_code,
    bio: p.bio,
    skills: p.skills ?? [],
    interests: p.interests ?? [],
    telegram: p.telegram,
    phone: p.phone ?? '',
    contactEmail: p.contact_email ?? '',
    avatarTone: p.avatar_tone,
    avatarUrl: p.avatar_url,
    role: p.role,
    // «Студент» або «Викладач» — обирається при реєстрації.
    accountType: p.account_type ?? 'student',
    isTeacher: p.account_type === 'teacher',
    isStaff: p.role === 'moderator' || p.role === 'admin',
    isAdmin: p.role === 'admin',
    blockedAt: p.blocked_at ?? null,
    blockedReason: p.blocked_reason ?? '',
    fullName: `${firstName} ${lastName}`.trim(),
    firstNameVocative: toVocative(firstName),
  }
}

async function loadProfile(userId) {
  const { data, error } = await supabase.from('profiles').select(PROFILE_COLUMNS).eq('id', userId).single()
  if (error) throw new AuthError('profile', 'Не вдалося завантажити профіль. Оновіть сторінку.')
  if (data.blocked_at) {
    // Заблокований адміністрацією — не впускаємо.
    await supabase.auth.signOut()
    currentUserId = null
    throw new AuthError('blocked', `Ваш профіль заблоковано адміністрацією.${data.blocked_reason ? ` Причина: ${data.blocked_reason}` : ''}`)
  }
  currentUserId = data.id
  if (!data.first_name || !data.last_name) return fillFromEmail(data)
  return toProfile(data)
}

/**
 * Акаунт без імені (наприклад, створений вручну в Supabase): ім'я, прізвище, інститут,
 * кафедру й курс заповнюємо з корпоративної пошти. Студент може змінити все в профілі.
 */
async function fillFromEmail(row) {
  const names = nameFromEmail(row.email)
  const study = studyFromEmail(row.email)
  const patch = {
    first_name: row.first_name || names.firstName,
    last_name: row.last_name || names.lastName,
    ...(study.institute && { institute: study.institute, department: study.department ?? '' }),
    ...(study.specialty && !row.specialty && { specialty: study.specialty }),
    ...(study.year && { year: study.year }),
  }
  const { data } = await supabase.from('profiles').update(patch).eq('id', row.id).select(PROFILE_COLUMNS).single()
  return toProfile(data ?? { ...row, ...patch })
}

// Supabase Auth errors → Ukrainian messages.
function authError(error, fallback = 'Не вдалося виконати дію. Спробуйте ще раз.') {
  const code = error?.code ?? ''
  const msg = (error?.message ?? '').toLowerCase()
  if (code === 'invalid_credentials' || msg.includes('invalid login')) return new AuthError('invalid-credentials', 'Невірна пошта або пароль.')
  if (code === 'otp_expired' || msg.includes('expired') || msg.includes('invalid')) return new AuthError('wrong-code', 'Невірний код або термін його дії минув. Надішліть новий.')
  if (code === 'over_email_send_rate_limit' || code === 'over_request_rate_limit' || error?.status === 429 || msg.includes('rate limit') || msg.includes('security purposes')) {
    return new AuthError('too-many', 'Забагато спроб. Зачекайте хвилину й спробуйте знову.')
  }
  if (msg.includes('database error saving new user')) return new AuthError('invalid-email', 'Реєстрація можлива лише з університетською поштою @lpnu.ua.')
  if (code === 'same_password') return new AuthError('same-password', 'Новий пароль має відрізнятися від старого.')
  if (code === 'weak_password') return new AuthError('weak-password', 'Пароль занадто простий.')
  if (msg.includes('email not confirmed')) return new AuthError('not-confirmed', 'Пошту не підтверджено. Зареєструйтеся ще раз, щоб отримати код.')
  if (msg.includes('fetch')) return new AuthError('offline', 'Немає зв’язку з сервером. Перевірте інтернет.')
  return new AuthError('unknown', fallback)
}

// ---------- session ----------

/**
 * Current session on app start. A registration that stopped between the code and the
 * password (pending_registration) does not count as signed in.
 */
export async function getSessionUser() {
  const { data } = await supabase.auth.getSession()
  const session = data.session
  if (!session) return null
  if (session.user.user_metadata?.pending_registration === true) {
    await supabase.auth.signOut()
    return null
  }
  try {
    return await loadProfile(session.user.id)
  } catch {
    return null
  }
}

export async function logout() {
  await supabase.auth.signOut()
  currentUserId = null
  resetRemoteStores()
}

/** Fires `callback(null)` when the session ends (expired, or signed out in another tab). */
export function onSessionChange(callback) {
  const { data } = supabase.auth.onAuthStateChange((event) => {
    if (event === 'SIGNED_OUT') {
      currentUserId = null
      callback(null)
    }
  })
  return () => data.subscription.unsubscribe()
}

// ---------- login ----------

export async function login({ email, password, remember = true }) {
  setRememberMe(remember)
  const { data, error } = await supabase.auth.signInWithPassword({ email: normalizeEmail(email), password })
  if (error) throw authError(error)
  return loadProfile(data.user.id)
}

// ---------- e-mail code (registration / password reset) ----------

export async function requestCode({ email, purpose }) {
  const e = normalizeEmail(email)
  const emailError = validateUniversityEmail(e)
  if (emailError) throw new AuthError('invalid-email', emailError)
  setRememberMe(true)

  const { error } = await supabase.auth.signInWithOtp({
    email: e,
    options:
      purpose === 'register'
        ? { shouldCreateUser: true, data: { pending_registration: true } }
        : { shouldCreateUser: false },
  })
  // Відновлення: однакова відповідь, чи існує акаунт, — щоб не розкривати зареєстровані пошти.
  const noAccount = error && (error.code === 'otp_disabled' || /signups not allowed/i.test(error.message))
  if (error && !(purpose === 'reset' && noAccount)) throw authError(error, 'Не вдалося надіслати код. Спробуйте пізніше.')
  return { expiresAt: Date.now() + CODE_TTL_MS }
}

export async function verifyCode({ email, purpose, code }) {
  const { data, error } = await supabase.auth.verifyOtp({ email: normalizeEmail(email), token: code, type: 'email' })
  if (error) throw authError(error)
  if (purpose === 'register' && data.user?.user_metadata?.pending_registration !== true) {
    // Пошта вже має завершений акаунт.
    await supabase.auth.signOut()
    throw new AuthError('email-taken', 'Акаунт з цією поштою вже існує. Увійдіть або відновіть пароль.')
  }
  return true
}

async function sessionUserId() {
  const { data } = await supabase.auth.getSession()
  const id = data.session?.user.id
  if (!id) throw new AuthError('not-verified', 'Спочатку підтвердіть пошту кодом.')
  return id
}

const TONES = ['violet', 'primary', 'green', 'orange', 'pink', 'cyan']

export async function completeRegistration({
  firstName,
  lastName,
  password,
  institute,
  department,
  group,
  year,
  specialty,
  accountType = 'student',
}) {
  if (!isPasswordValid(password)) throw new AuthError('weak-password', 'Пароль не відповідає вимогам.')
  const userId = await sessionUserId()
  const names = { first_name: firstName.trim(), last_name: lastName.trim() }
  const { data: s } = await supabase.auth.getSession()
  const study = studyFromEmail(s.session.user.email)

  const resolvedInstitute = institute || study.institute || ''
  const resolvedDepartment = department ?? study.department ?? ''
  const resolvedGroup = (group || '').trim().toUpperCase()
  const resolvedYear = year || study.year
  const resolvedSpecialty = specialty || study.specialty

  const { error } = await supabase.auth.updateUser({
    password,
    data: { ...names, pending_registration: false },
  })
  if (error) throw authError(error)

  const { error: profileError } = await supabase
    .from('profiles')
    .update({
      ...names,
      avatar_tone: TONES[Math.floor(Math.random() * TONES.length)],
      account_type: accountType === 'teacher' ? 'teacher' : 'student',
      ...(resolvedInstitute && { institute: resolvedInstitute, department: resolvedDepartment }),
      ...(resolvedGroup && { group_code: resolvedGroup }),
      ...(resolvedSpecialty && { specialty: resolvedSpecialty }),
      ...(resolvedYear && { year: resolvedYear }),
    })
    .eq('id', userId)

  if (profileError) {
    throw new AuthError('profile', 'Акаунт створено, але не вдалося зберегти дані профілю. Змініть їх у профілі.')
  }
  return loadProfile(userId)
}

export async function resetPassword({ password }) {
  if (!isPasswordValid(password)) throw new AuthError('weak-password', 'Пароль не відповідає вимогам.')
  await sessionUserId()
  const { error } = await supabase.auth.updateUser({ password })
  if (error) throw authError(error)
  // Далі студент входить з новим паролем.
  await supabase.auth.signOut()
  currentUserId = null
}

// ---------- profile ----------

const PROFILE_FIELDS = {
  firstName: 'first_name',
  lastName: 'last_name',
  institute: 'institute',
  department: 'department',
  year: 'year',
  specialty: 'specialty',
  group: 'group_code',
  bio: 'bio',
  skills: 'skills',
  interests: 'interests',
  telegram: 'telegram',
  phone: 'phone',
  contactEmail: 'contact_email',
  avatarTone: 'avatar_tone',
  avatarUrl: 'avatar_url',
  accountType: 'account_type',
}

const AVATARS = 'avatars'

/** Uploads a cropped photo (data: URL) to avatars/<userId>/ and removes the old ones. */
async function uploadAvatar(userId, dataUrl) {
  const blob = await (await fetch(dataUrl)).blob()
  const name = `avatar-${Date.now()}.jpg`
  const { error } = await supabase.storage.from(AVATARS).upload(`${userId}/${name}`, blob, { contentType: blob.type || 'image/jpeg' })
  if (error) throw new AuthError('upload-failed', 'Не вдалося завантажити фото. Спробуйте інше зображення (до 2 МБ).')
  await removeAvatars(userId, name)
  return supabase.storage.from(AVATARS).getPublicUrl(`${userId}/${name}`).data.publicUrl
}

async function removeAvatars(userId, keep) {
  const { data } = await supabase.storage.from(AVATARS).list(userId)
  const old = (data ?? []).filter((f) => f.name !== keep).map((f) => `${userId}/${f.name}`)
  if (old.length) await supabase.storage.from(AVATARS).remove(old)
}

export async function updateProfile(userId, patch) {
  const row = {}
  for (const [key, value] of Object.entries(patch)) {
    if (PROFILE_FIELDS[key]) row[PROFILE_FIELDS[key]] = value
  }
  if (typeof row.avatar_url === 'string' && row.avatar_url.startsWith('data:')) {
    row.avatar_url = await uploadAvatar(userId, row.avatar_url)
  } else if (row.avatar_url === null) {
    await removeAvatars(userId)
  }

  const { data, error } = await supabase.from('profiles').update(row).eq('id', userId).select(PROFILE_COLUMNS).single()
  if (error) {
    throw new AuthError(
      'save-failed',
      error.code === '23514' ? 'Перевірте поля профілю: деякі значення задовгі або у неправильному форматі.' : 'Не вдалося зберегти зміни. Спробуйте ще раз.',
    )
  }
  return toProfile(data)
}

// ---------- account settings ----------

export async function changePassword(userId, { currentPassword, newPassword }) {
  if (!isPasswordValid(newPassword)) throw new AuthError('weak-password', 'Новий пароль не відповідає вимогам.')
  const { data } = await supabase.auth.getSession()
  const email = data.session?.user.email
  // Supabase не перевіряє старий пароль сам — перевіряємо входом.
  const { error: checkError } = await supabase.auth.signInWithPassword({ email, password: currentPassword })
  if (checkError) throw new AuthError('wrong-password', 'Поточний пароль невірний.')
  const { error } = await supabase.auth.updateUser({ password: newPassword })
  if (error) throw authError(error)
}