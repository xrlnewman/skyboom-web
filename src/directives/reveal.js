/**
 * v-reveal — scroll-into-view entrance animation.
 *
 * Adds the `is-revealed` class the first time the element scrolls into the
 * viewport (fires once, then stops observing). Pair with the `.reveal`
 * styles in global.css for a fade + slide-up effect.
 *
 * Optional binding value is a stagger delay in ms, applied via inline
 * `transition-delay` so siblings in the same row can cascade:
 *   <div v-reveal>…</div>          // 0ms
 *   <div v-reveal="80">…</div>     // 80ms
 *   <div v-reveal="160">…</div>    // 160ms
 *
 * Respects `prefers-reduced-motion`: when the user opts out of motion the
 * element is shown immediately with no transition and the observer is skipped.
 *
 * Zero dependencies — plain IntersectionObserver, matches the StatCounter
 * pattern already used on the site.
 */

const REVEALED = 'is-revealed'

// One shared observer for all v-reveal elements (cheaper than one each).
let observer = null
// Per-element bookkeeping so we can read the delay on intersect + clean up.
const registry = new WeakMap()

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

function reveal(el, delay) {
  if (delay > 0) el.style.transitionDelay = `${delay}ms`
  el.classList.add(REVEALED)
}

function ensureObserver() {
  if (observer || typeof IntersectionObserver === 'undefined') return observer
  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        const el = entry.target
        const meta = registry.get(el)
        reveal(el, meta ? meta.delay : 0)
        observer.unobserve(el)
        registry.delete(el)
      }
    },
    // 任意像素进入（含视口下方提前 10% 预触发）即显示——既自然又**绝不留底部死区**，
    // 避免「瞬时跳到页底时最后一块卡在 opacity:0」导致内容永久隐藏。
    { threshold: 0, rootMargin: '0px 0px 10% 0px' },
  )
  return observer
}

// Normalize the binding value (number, numeric string, or undefined) to ms.
function delayFrom(binding) {
  const v = Number(binding?.value)
  return Number.isFinite(v) && v > 0 ? v : 0
}

const directive = {
  mounted(el, binding) {
    el.classList.add('reveal')

    // Reduced motion, or no IO support (old browser / SSR): show at once.
    if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
      el.classList.add(REVEALED)
      return
    }

    const delay = delayFrom(binding)
    registry.set(el, { delay })
    ensureObserver().observe(el)
  },

  unmounted(el) {
    if (observer && registry.has(el)) {
      observer.unobserve(el)
      registry.delete(el)
    }
  },
}

export default directive
