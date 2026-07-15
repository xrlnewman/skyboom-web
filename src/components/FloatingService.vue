<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { useSettings } from '@/composables/useSettings'

/**
 * FloatingService — fixed bottom-right contact rail.
 *
 * Vertical stack of round engineering-orange buttons; on hover each slides
 * out a Chinese label to its left (WeChat shows a QR popover instead).
 * Every channel is driven by /api/settings (same source as the footer) and
 * only renders when its value is configured. "Back to top" appears only
 * after the user scrolls past one viewport and smooth-scrolls home.
 *
 * Zero deps — native + global.css tokens, matches the rest of the site.
 */

const { t } = useI18n()
const router = useRouter()
const { settings } = useSettings()

// --- WhatsApp link (mirror AppFooter): bare number -> wa.me, else passthrough.
const whatsappHref = computed(() => {
  const v = settings.whatsapp
  if (!v) return ''
  if (/^https?:/i.test(v)) return v
  return 'https://wa.me/' + String(v).replace(/[^\d]/g, '')
})

// --- WeChat QR: optional image from settings; falls back to a labeled card.
const wechatQr = computed(() => settings.wechat_qr || settings.wechat || '')

function goContact() {
  router.push('/contact')
}

// --- Back to top: show after scrolling one viewport.
const showTop = ref(false)
let ticking = false

function onScroll() {
  if (ticking) return
  ticking = true
  requestAnimationFrame(() => {
    showTop.value = window.scrollY > window.innerHeight * 0.6
    ticking = false
  })
}

function scrollTop() {
  const reduce =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
}

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
})
</script>

<template>
  <aside class="fs" aria-label="客服">
    <!-- Phone -->
    <div v-if="settings.phone" class="fs__item">
      <a class="fs__btn" :href="`tel:${settings.phone}`" aria-label="电话">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" /></svg>
      </a>
      <span class="fs__pop fs__pop--label">
        <span class="fs__pop-cap">电话咨询</span>
        <span class="fs__pop-val">{{ settings.phone }}</span>
      </span>
    </div>

    <!-- Online consult -> /contact -->
    <div class="fs__item">
      <button class="fs__btn" type="button" aria-label="在线咨询" @click="goContact">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" /></svg>
      </button>
      <span class="fs__pop fs__pop--label">
        <span class="fs__pop-cap">在线咨询</span>
        <span class="fs__pop-val">在线留言</span>
      </span>
    </div>

    <!-- WhatsApp -->
    <div v-if="whatsappHref" class="fs__item">
      <a class="fs__btn fs__btn--wa" :href="whatsappHref" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2c-5.5 0-9.96 4.46-9.96 9.96 0 1.76.46 3.48 1.34 5L2 22l5.16-1.35a9.93 9.93 0 0 0 4.88 1.27h.01c5.5 0 9.96-4.46 9.96-9.96 0-2.66-1.04-5.16-2.92-7.04A9.9 9.9 0 0 0 12.04 2zm0 1.67c2.21 0 4.29.86 5.86 2.42a8.23 8.23 0 0 1 2.43 5.87c0 4.57-3.72 8.29-8.3 8.29a8.27 8.27 0 0 1-4.21-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.24 8.24 0 0 1-1.27-4.43c0-4.57 3.72-8.29 8.29-8.29zm-3.2 4.42c-.15 0-.4.06-.6.28-.21.22-.8.78-.8 1.9 0 1.12.82 2.2.93 2.36.12.15 1.6 2.45 3.88 3.43.54.24.96.38 1.29.48.54.17 1.04.15 1.43.09.44-.07 1.34-.55 1.53-1.07.19-.53.19-.98.13-1.07-.05-.1-.2-.15-.43-.27-.22-.11-1.34-.66-1.55-.73-.21-.08-.36-.11-.51.11-.15.22-.58.73-.72.88-.13.15-.26.17-.49.06-.22-.11-.94-.35-1.79-1.1-.66-.59-1.11-1.32-1.24-1.54-.13-.22-.01-.34.1-.45.1-.1.22-.26.33-.39.11-.13.15-.22.22-.37.08-.15.04-.28-.02-.39-.06-.11-.5-1.23-.69-1.68-.18-.44-.37-.38-.5-.39-.13-.01-.28-.01-.43-.01z" /></svg>
      </a>
      <span class="fs__pop fs__pop--label">
        <span class="fs__pop-cap">WhatsApp</span>
        <span class="fs__pop-val">{{ settings.whatsapp }}</span>
      </span>
    </div>

    <!-- Email -->
    <div v-if="settings.email" class="fs__item">
      <a class="fs__btn" :href="`mailto:${settings.email}`" aria-label="邮箱">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>
      </a>
      <span class="fs__pop fs__pop--label">
        <span class="fs__pop-cap">邮件咨询</span>
        <span class="fs__pop-val">{{ settings.email }}</span>
      </span>
    </div>

    <!-- WeChat (QR popover) -->
    <div class="fs__item">
      <button class="fs__btn fs__btn--wx" type="button" aria-label="微信">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8.7 3C4.9 3 1.8 5.6 1.8 8.8c0 1.8 1 3.4 2.6 4.5l-.6 2 2.3-1.2c.8.2 1.6.4 2.6.4h.5a4.7 4.7 0 0 1-.2-1.4c0-2.9 2.8-5.2 6.2-5.2h.4C15.4 4.9 12.3 3 8.7 3zM6.3 7.4a.9.9 0 1 1 0 1.8.9.9 0 0 1 0-1.8zm4.9 0a.9.9 0 1 1 0 1.8.9.9 0 0 1 0-1.8zm5 1.6c-3 0-5.4 2-5.4 4.5s2.4 4.5 5.4 4.5c.7 0 1.4-.1 2-.3l1.9 1-.5-1.7c1.3-.9 2.1-2.2 2.1-3.5 0-2.5-2.4-4.5-5.5-4.5zm-1.9 3a.7.7 0 1 1 0 1.5.7.7 0 0 1 0-1.5zm3.7 0a.7.7 0 1 1 0 1.5.7.7 0 0 1 0-1.5z" /></svg>
      </button>
      <div class="fs__pop fs__pop--qr">
        <img v-if="wechatQr" :src="wechatQr" alt="微信二维码" class="fs__qr-img" />
        <div v-else class="fs__qr-ph">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><path d="M14 14h3v3M21 14v.01M17 21h.01M21 17v4M14 21h.01" /></svg>
        </div>
        <span class="fs__qr-cap">微信二维码</span>
        <span class="fs__qr-sub">扫一扫，添加咨询</span>
      </div>
    </div>

    <!-- Back to top -->
    <transition name="fs-top">
      <div v-show="showTop" class="fs__item fs__item--top">
        <button class="fs__btn fs__btn--top" type="button" aria-label="返回顶部" @click="scrollTop">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6" /></svg>
        </button>
        <span class="fs__pop fs__pop--label">
          <span class="fs__pop-val">返回顶部</span>
        </span>
      </div>
    </transition>
  </aside>
</template>

<style scoped>
.fs {
  position: fixed;
  inset-inline-end: 22px;
  bottom: 28px;
  z-index: 90;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* each row: button + its hover popover */
.fs__item {
  position: relative;
  display: flex;
  justify-content: flex-end;
}

.fs__btn {
  position: relative;
  display: grid;
  place-items: center;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: #fff;
  color: var(--c-ink-2);
  border: 1px solid var(--c-line);
  box-shadow: var(--shadow-s);
  transition: background var(--t), color var(--t), transform var(--t),
    box-shadow var(--t), border-color var(--t);
}
.fs__btn svg {
  width: 23px;
  height: 23px;
}
.fs__btn:hover {
  background: var(--c-primary);
  color: #fff;
  border-color: transparent;
  transform: translateY(-3px);
  box-shadow: 0 12px 26px rgba(255, 106, 0, 0.34);
}
/* brand-tinted resting state for messaging channels */
.fs__btn--wa { color: #25d366; }
.fs__btn--wx { color: #1aad19; }
.fs__btn--wa:hover,
.fs__btn--wx:hover { color: #fff; }

/* ---- hover popover (shared) ---- */
.fs__pop {
  position: absolute;
  top: 50%;
  inset-inline-end: calc(100% + 12px);
  transform: translateY(-50%) translateX(10px);
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity var(--t), transform var(--t), visibility var(--t);
  box-shadow: var(--shadow);
}
[dir='rtl'] .fs__pop {
  transform: translateY(-50%) translateX(-10px);
}
.fs__item:hover .fs__pop {
  opacity: 1;
  visibility: visible;
  transform: translateY(-50%) translateX(0);
}

/* label popover: caption + value */
.fs__pop--label {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 2px;
  padding: 9px 16px;
  border-radius: var(--radius-s);
  background: var(--c-ink);
  color: #fff;
  white-space: nowrap;
  text-align: end;
}
/* little arrow pointing at the button */
.fs__pop--label::after {
  content: '';
  position: absolute;
  top: 50%;
  inset-inline-start: 100%;
  transform: translateY(-50%);
  border: 6px solid transparent;
  border-inline-start-color: var(--c-ink);
}
[dir='rtl'] .fs__pop--label::after {
  transform: translateY(-50%) scaleX(-1);
}
.fs__pop-cap {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--c-primary-l);
}
.fs__pop-val {
  font-size: 14px;
  font-weight: 600;
  color: #fff;
}

/* QR popover */
.fs__pop--qr {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  width: 168px;
  padding: 16px 16px 14px;
  border-radius: var(--radius);
  background: #fff;
  border: 1px solid var(--c-line);
  text-align: center;
}
.fs__pop--qr::after {
  content: '';
  position: absolute;
  top: 50%;
  inset-inline-start: 100%;
  transform: translateY(-50%);
  border: 7px solid transparent;
  border-inline-start-color: #fff;
}
[dir='rtl'] .fs__pop--qr::after {
  transform: translateY(-50%) scaleX(-1);
}
.fs__qr-img {
  width: 128px;
  height: 128px;
  object-fit: contain;
  border-radius: var(--radius-s);
}
.fs__qr-ph {
  display: grid;
  place-items: center;
  width: 128px;
  height: 128px;
  border-radius: var(--radius-s);
  background: var(--c-bg-soft);
  border: 1px dashed var(--c-line);
  color: var(--c-text-2);
}
.fs__qr-ph svg {
  width: 52px;
  height: 52px;
}
.fs__qr-cap {
  font-size: 14px;
  font-weight: 700;
  color: var(--c-ink);
}
.fs__qr-sub {
  font-size: 12px;
  color: var(--c-text-2);
  margin-top: -4px;
}

/* ---- back to top enter/leave ---- */
.fs-top-enter-active,
.fs-top-leave-active {
  transition: opacity var(--t), transform var(--t);
}
.fs-top-enter-from,
.fs-top-leave-to {
  opacity: 0;
  transform: translateY(10px) scale(0.9);
}

/* ---- responsive: shrink on phones, drop hover labels (no hover anyway) ---- */
@media (max-width: 768px) {
  .fs {
    inset-inline-end: 14px;
    bottom: 16px;
    gap: 10px;
  }
  .fs__btn {
    width: 44px;
    height: 44px;
  }
  .fs__btn svg {
    width: 20px;
    height: 20px;
  }
  /* labels would crowd the screen on touch; QR still works on tap-hover */
  .fs__pop--label {
    display: none;
  }
  .fs__pop--qr {
    width: 150px;
  }
  .fs__qr-img,
  .fs__qr-ph {
    width: 116px;
    height: 116px;
  }
}
</style>
