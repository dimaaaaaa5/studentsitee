/**
 * LOCAL DEMO AUTHENTICATION — NOT SECURE, NOT FOR PRODUCTION.
 *
 * Accounts live in this browser's localStorage. There is no server, no real e-mail, and
 * anyone with access to the browser can read or change this data. Passwords are stored as
 * salted SHA-256 only so they are not kept in plain text; client-side hashing is NOT a
 * security measure. Until e-mail sending exists, verification codes are printed to the
 * browser console in dev mode only (never shown in the UI).
 *
 * Every function is async and mirrors an endpoint a real backend would provide
 * (POST /auth/login, /auth/register/start, /auth/verify, /auth/password/reset, …),
 * so the UI can switch to an API client without changes.
 */
import { toVocative } from '@/utils/names'
import { delay } from './api'
import { local, session } from './storage'

const USERS_KEY = 'lp-demo-users'
const SESSION_KEY = 'lp-session'
const PENDING_KEY = 'lp-pending-verification'
const CODE_TTL_MS = 10 * 60_000
const MAX_CODE_ATTEMPTS = 5

export const LPNU_EMAIL_RE = /^[a-z0-9._%+-]+@lpnu\.ua$/i
export const DEMO_ACCOUNT = { email: 'dmytro.andrushkov@lpnu.ua', password: 'demo12345' }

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

// ---------- internals ----------

const toHex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
const randomHex = (bytes = 16) => toHex(crypto.getRandomValues(new Uint8Array(bytes)))

async function hashPassword(password, salt) {
  const data = new TextEncoder().encode(`${salt}:${password}`)
  return toHex(await crypto.subtle.digest('SHA-256', data))
}

const getUsers = () => local.get(USERS_KEY, [])
const saveUsers = (users) => local.set(USERS_KEY, users)
const findUser = (email) => getUsers().find((u) => u.email === normalizeEmail(email))

const DEFAULT_PROFILE = {
  institute: 'ikni',
  department: '',
  year: 1,
  specialty: '',
  group: '',
  bio: '',
  skills: [],
  interests: [],
  telegram: '',
  avatarUrl: null,
}

const TONES = ['violet', 'primary', 'green', 'orange', 'pink', 'cyan']

/** Public shape exposed to the app (never includes password data). */
export function toPublicUser(u) {
  if (!u) return null
  return {
    id: u.id,
    email: u.email,
    createdAt: u.createdAt,
    ...u.profile,
    fullName: `${u.profile.firstName} ${u.profile.lastName}`,
    firstNameVocative: toVocative(u.profile.firstName),
  }
}

/** Seeds the demo account on first use so "Демо-вхід" always works. */
async function ensureDemoAccount() {
  if (findUser(DEMO_ACCOUNT.email)) return
  const salt = randomHex()
  saveUsers([
    ...getUsers(),
    {
      id: 'u-1',
      email: DEMO_ACCOUNT.email,
      salt,
      passwordHash: await hashPassword(DEMO_ACCOUNT.password, salt),
      createdAt: new Date().toISOString(),
      profile: {
        ...DEFAULT_PROFILE,
        firstName: 'Дмитро',
        lastName: 'Андрушков',
        institute: 'ikni',
        department: 'sapr',
        year: 1,
        specialty: 'Системна інженерія',
        group: 'СІ-11',
        bio: 'Першокурсник, цікавлюся IoT і веброзробкою. Шукаю команду на хакатон.',
        skills: ['JavaScript', 'React', 'Arduino'],
        interests: ['Хакатони', 'Футбол', 'Настільні ігри'],
        telegram: '@dmytro_a',
        avatarTone: 'violet',
      },
    },
  ])
}

// ---------- session ----------

/** Current session (sync, for app start). "Remember me" → localStorage, otherwise sessionStorage. */
export function getSessionUser() {
  const s = local.get(SESSION_KEY, null) ?? session.get(SESSION_KEY, null)
  if (!s) return null
  const user = getUsers().find((u) => u.id === s.userId)
  return toPublicUser(user)
}

function startSession(userId, remember) {
  const value = { userId, startedAt: new Date().toISOString() }
  local.set(SESSION_KEY, remember ? value : undefined)
  session.set(SESSION_KEY, remember ? undefined : value)
}

export async function logout() {
  await delay(150)
  local.set(SESSION_KEY, undefined)
  session.set(SESSION_KEY, undefined)
}

/** Fires `callback` when the session changes in another tab (logout / login elsewhere). */
export function onSessionChange(callback) {
  const handler = (e) => {
    if (e.key === SESSION_KEY || e.key === USERS_KEY) callback(getSessionUser())
  }
  window.addEventListener('storage', handler)
  return () => window.removeEventListener('storage', handler)
}

// ---------- login ----------

export async function login({ email, password, remember = true }) {
  await ensureDemoAccount()
  await delay(500)
  const user = findUser(email)
  // Same message for unknown e-mail and wrong password (don't reveal which accounts exist).
  if (!user || (await hashPassword(password, user.salt)) !== user.passwordHash) {
    throw new AuthError('invalid-credentials', 'Невірна пошта або пароль.')
  }
  startSession(user.id, remember)
  return toPublicUser(user)
}

export const loginDemo = () => login({ ...DEMO_ACCOUNT, remember: true })

// ---------- e-mail verification (registration / password reset) ----------

/** Creates a 6-digit code. The backend will e-mail it; until then it is logged in dev mode. */
export async function requestCode({ email, purpose }) {
  await ensureDemoAccount()
  await delay(600)
  const e = normalizeEmail(email)
  const emailError = validateUniversityEmail(e)
  if (emailError) throw new AuthError('invalid-email', emailError)

  const exists = Boolean(findUser(e))
  if (purpose === 'register' && exists) throw new AuthError('email-taken', 'Акаунт з цією поштою вже існує. Увійдіть або відновіть пароль.')
  // Same answer whether or not the account exists (don't reveal registered e-mails).
  if (purpose === 'reset' && !exists) return { expiresAt: Date.now() + CODE_TTL_MS }

  const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000).padStart(6, '0')
  session.set(PENDING_KEY, { email: e, purpose, code, expiresAt: Date.now() + CODE_TTL_MS, attempts: 0, verified: false })
  if (import.meta.env.DEV) console.info(`[dev] Код підтвердження для ${e}: ${code}`)
  return { expiresAt: Date.now() + CODE_TTL_MS }
}

export async function verifyCode({ email, purpose, code }) {
  await delay(400)
  const pending = session.get(PENDING_KEY, null)
  if (!pending || pending.email !== normalizeEmail(email) || pending.purpose !== purpose) {
    throw new AuthError('no-pending', 'Код не запитано або він застарів. Надішліть новий.')
  }
  if (Date.now() > pending.expiresAt) throw new AuthError('expired', 'Термін дії коду минув. Надішліть новий.')
  if (pending.attempts >= MAX_CODE_ATTEMPTS) throw new AuthError('too-many', 'Забагато спроб. Надішліть новий код.')
  if (pending.code !== code) {
    session.set(PENDING_KEY, { ...pending, attempts: pending.attempts + 1 })
    throw new AuthError('wrong-code', `Невірний код. Залишилось спроб: ${MAX_CODE_ATTEMPTS - pending.attempts - 1}.`)
  }
  session.set(PENDING_KEY, { ...pending, verified: true })
  return true
}

function consumeVerified(email, purpose) {
  const pending = session.get(PENDING_KEY, null)
  if (!pending?.verified || pending.email !== normalizeEmail(email) || pending.purpose !== purpose) {
    throw new AuthError('not-verified', 'Спочатку підтвердіть пошту кодом.')
  }
  session.set(PENDING_KEY, undefined)
}

export async function completeRegistration({ email, firstName, lastName, password }) {
  await delay(500)
  if (!isPasswordValid(password)) throw new AuthError('weak-password', 'Пароль не відповідає вимогам.')
  consumeVerified(email, 'register')
  const salt = randomHex()
  const user = {
    id: `u-${randomHex(6)}`,
    email: normalizeEmail(email),
    salt,
    passwordHash: await hashPassword(password, salt),
    createdAt: new Date().toISOString(),
    profile: {
      ...DEFAULT_PROFILE,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      avatarTone: TONES[Math.floor(Math.random() * TONES.length)],
    },
  }
  saveUsers([...getUsers(), user])
  startSession(user.id, true)
  return toPublicUser(user)
}

export async function resetPassword({ email, password }) {
  await delay(500)
  if (!isPasswordValid(password)) throw new AuthError('weak-password', 'Пароль не відповідає вимогам.')
  consumeVerified(email, 'reset')
  const salt = randomHex()
  const passwordHash = await hashPassword(password, salt)
  saveUsers(getUsers().map((u) => (u.email === normalizeEmail(email) ? { ...u, salt, passwordHash } : u)))
}

// ---------- profile ----------

const PROFILE_FIELDS = ['firstName', 'lastName', 'institute', 'department', 'year', 'specialty', 'group', 'bio', 'skills', 'interests', 'telegram', 'avatarTone', 'avatarUrl']

export async function updateProfile(userId, patch) {
  await delay(400)
  const clean = Object.fromEntries(Object.entries(patch).filter(([k]) => PROFILE_FIELDS.includes(k)))
  let updated = null
  const saved = saveUsers(
    getUsers().map((u) => {
      if (u.id !== userId) return u
      updated = { ...u, profile: { ...u.profile, ...clean } }
      return updated
    }),
  )
  if (!updated) throw new AuthError('not-found', 'Користувача не знайдено.')
  if (!saved) throw new AuthError('save-failed', 'Не вдалося зберегти зміни. Спробуйте менше фото або оновіть сторінку.')
  return toPublicUser(updated)
}

// ---------- account settings ----------

export async function changePassword(userId, { currentPassword, newPassword }) {
  await delay(500)
  const user = getUsers().find((u) => u.id === userId)
  if (!user || (await hashPassword(currentPassword, user.salt)) !== user.passwordHash) {
    throw new AuthError('wrong-password', 'Поточний пароль невірний.')
  }
  if (!isPasswordValid(newPassword)) throw new AuthError('weak-password', 'Новий пароль не відповідає вимогам.')
  const salt = randomHex()
  const passwordHash = await hashPassword(newPassword, salt)
  saveUsers(getUsers().map((u) => (u.id === userId ? { ...u, salt, passwordHash } : u)))
}

/** Removes this account's locally stored activity and messages (not the account itself). */
export function clearAccountData(userId) {
  const prefix = `lp:${userId}:`
  Object.keys(localStorage)
    .filter((k) => k.startsWith(prefix))
    .forEach((k) => localStorage.removeItem(k))
}
