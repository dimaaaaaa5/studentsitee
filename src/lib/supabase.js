import { createClient } from '@supabase/supabase-js'

// Значення беруться з .env.local (локально) або з налаштувань хостингу.
// Ключ anon/publishable не секретний: дані захищають правила RLS у базі.
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!url || !key) {
  throw new Error('Не задано VITE_SUPABASE_URL або VITE_SUPABASE_ANON_KEY. Створіть .env.local за зразком .env.example.')
}

const REMEMBER_KEY = 'lp-remember'

/**
 * «Запам’ятати мене»: сесія живе в localStorage, інакше — у sessionStorage
 * (зникає після закриття браузера).
 */
const authStorage = {
  getItem: (k) => localStorage.getItem(k) ?? sessionStorage.getItem(k),
  setItem: (k, v) => {
    const remember = localStorage.getItem(REMEMBER_KEY) !== '0'
    ;(remember ? localStorage : sessionStorage).setItem(k, v)
    ;(remember ? sessionStorage : localStorage).removeItem(k)
  },
  removeItem: (k) => {
    localStorage.removeItem(k)
    sessionStorage.removeItem(k)
  },
}

export const setRememberMe = (remember) => localStorage.setItem(REMEMBER_KEY, remember ? '1' : '0')

export const supabase = createClient(url, key, {
  auth: { storage: authStorage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
})
