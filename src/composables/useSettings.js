import { reactive, readonly, watch } from 'vue'
import request from '@/utils/request'
import { getLocale } from '@/i18n'

/**
 * Site settings (/api/settings) shared across Header + Footer.
 * Fetched once per language and cached; re-fetched when the locale changes
 * so localized fields (site_name, slogan, copyright…) stay in sync.
 *
 * `settings` is a flat reactive object (not a ref), so property access like
 * `settings.copyright` reacts correctly both in templates AND in computed()
 * — accessing a property off a ref inside a computed would NOT auto-unwrap.
 */
const settings = reactive({
  site_name: 'Skyboom',
  slogan: '',
  logo: '',
  logo_dark: '',
  copyright: '',
  icp: '',
  company_name: '',
  address: '',
  phone: '',
  email: '',
  whatsapp: '',
  facebook: '',
  linkedin: '',
  tiktok: '',
  instagram: '',
  youtube: '',
  stat_year: '',
  stat_patents: '',
  stat_countries: '',
  stat_models: '',
})

const meta = reactive({ loaded: false, loadedLang: '' })

let inflight = null

export async function fetchSettings(force = false) {
  const lang = getLocale()
  if (!force && meta.loaded && meta.loadedLang === lang) return settings
  if (inflight) return inflight
  inflight = request
    .get('/settings')
    .then((data) => {
      if (data && typeof data === 'object') {
        // Mutate keys in place to keep the same reactive proxy.
        Object.keys(data).forEach((k) => {
          settings[k] = data[k]
        })
      }
      meta.loaded = true
      meta.loadedLang = lang
      return settings
    })
    .catch((err) => {
      // Soft-fail: keep defaults so the shell still renders.
      console.warn('[settings] load failed:', err?.message || err)
      return settings
    })
    .finally(() => {
      inflight = null
    })
  return inflight
}

let watcherBound = false

export function useSettings() {
  // Re-fetch settings whenever the active locale changes.
  if (!watcherBound) {
    watcherBound = true
    watch(
      () => getLocale(),
      () => {
        fetchSettings(true)
      },
    )
  }
  return {
    settings: readonly(settings),
    fetchSettings,
  }
}
