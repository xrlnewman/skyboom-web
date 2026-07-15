import { createI18n } from 'vue-i18n'
import zh from '@/locales/zh'
import en from '@/locales/en'
import ru from '@/locales/ru'
import ar from '@/locales/ar'

// 当前阶段只开放中 / 英；俄语·阿拉伯语翻译就绪后，把下面两行取消注释即可恢复（messages 与 RTL 已保留）。
export const SUPPORTED_LOCALES = [
  { code: 'zh', label: '中文' },
  { code: 'en', label: 'English' },
  // { code: 'ru', label: 'Русский' },
  // { code: 'ar', label: 'العربية' },
]

const STORAGE_KEY = 'skyboom_lang'
const RTL_LOCALES = ['ar']
const DEFAULT_LOCALE = 'zh'

function resolveInitialLocale() {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved && SUPPORTED_LOCALES.some((l) => l.code === saved)) {
    return saved
  }
  return DEFAULT_LOCALE
}

const i18n = createI18n({
  legacy: false,
  globalInjection: true,
  locale: resolveInitialLocale(),
  fallbackLocale: 'en',
  messages: { zh, en, ru, ar },
})

/** Reflect locale onto <html lang> + dir (rtl for arabic). */
export function applyDocumentLocale(locale) {
  const html = document.documentElement
  html.setAttribute('lang', locale)
  html.setAttribute('dir', RTL_LOCALES.includes(locale) ? 'rtl' : 'ltr')
}

/** Current active locale code (used by request.js to set ?lang). */
export function getLocale() {
  return i18n.global.locale.value
}

/** Switch locale, persist it, and update <html> dir/lang. */
export function setLocale(locale) {
  if (!SUPPORTED_LOCALES.some((l) => l.code === locale)) return
  i18n.global.locale.value = locale
  localStorage.setItem(STORAGE_KEY, locale)
  applyDocumentLocale(locale)
}

// Apply on initial load.
applyDocumentLocale(getLocale())

export default i18n
