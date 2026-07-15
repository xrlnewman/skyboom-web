<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'

/**
 * Animated count-up number. Accepts raw strings like "2014", "20+", "30+".
 * Parses the leading integer to animate and preserves any prefix/suffix
 * (e.g. the trailing "+"). Animation starts when scrolled into view.
 */
const props = defineProps({
  value: { type: [String, Number], default: '0' },
  duration: { type: Number, default: 1600 },
})

const raw = computed(() => String(props.value ?? ''))
const match = computed(() => raw.value.match(/(\d[\d,]*)/))
const target = computed(() =>
  match.value ? parseInt(match.value[1].replace(/,/g, ''), 10) : 0,
)
const prefix = computed(() =>
  match.value ? raw.value.slice(0, match.value.index) : '',
)
const suffix = computed(() =>
  match.value
    ? raw.value.slice(match.value.index + match.value[1].length)
    : raw.value,
)

const display = ref(0)
const el = ref(null)
let observer = null
let started = false
let rafId = null

function run() {
  if (started) return
  started = true
  const end = target.value
  if (end <= 0) {
    display.value = end
    return
  }
  const start = performance.now()
  const dur = props.duration
  const tick = (now) => {
    const p = Math.min((now - start) / dur, 1)
    // easeOutCubic
    const eased = 1 - Math.pow(1 - p, 3)
    display.value = Math.round(end * eased)
    if (p < 1) rafId = requestAnimationFrame(tick)
  }
  rafId = requestAnimationFrame(tick)
}

onMounted(() => {
  if (typeof IntersectionObserver === 'undefined') {
    run()
    return
  }
  observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        run()
        observer && observer.disconnect()
      }
    },
    { threshold: 0.4 },
  )
  if (el.value) observer.observe(el.value)
})

onBeforeUnmount(() => {
  if (observer) observer.disconnect()
  if (rafId) cancelAnimationFrame(rafId)
})
</script>

<template>
  <span ref="el" class="stat-counter">{{ prefix }}{{ display }}{{ suffix }}</span>
</template>
