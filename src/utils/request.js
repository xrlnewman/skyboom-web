import axios from 'axios'
import { getLocale } from '@/i18n'

/**
 * Shared axios instance for the public site API.
 * - baseURL = /api  (dev proxied to skyboom-server :8002)
 * - every GET automatically carries ?lang=<current locale>
 * - response interceptor unwraps the unified envelope { code, message, data }
 *   returning `data` directly when code === 0, otherwise rejecting.
 */
const request = axios.create({
  baseURL: (import.meta.env.VITE_API_BASE || '') + '/api',
  timeout: 15000,
})

// ---- request: inject current language on EVERY request ----
// GET/POST alike carry ?lang= and an X-Lang header so the backend can
// localize both data and validation error messages (e.g. contact form).
request.interceptors.request.use(
  (config) => {
    const lang = getLocale()
    config.params = { lang, ...(config.params || {}) }
    config.headers = { ...(config.headers || {}), 'X-Lang': lang }
    return config
  },
  (error) => Promise.reject(error),
)

// ---- response: unwrap unified envelope ----
request.interceptors.response.use(
  (response) => {
    const body = response.data
    // Non-enveloped responses pass through untouched.
    if (body == null || typeof body !== 'object' || !('code' in body)) {
      return body
    }
    if (body.code === 0) {
      return body.data
    }
    const err = new Error(body.message || `请求失败 (code ${body.code})`)
    err.code = body.code
    err.payload = body
    return Promise.reject(err)
  },
  (error) => Promise.reject(error),
)

export default request
