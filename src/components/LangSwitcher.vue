<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import { SUPPORTED_LOCALES, setLocale } from '@/i18n'

const { locale } = useI18n()
const open = ref(false)
const root = ref(null)

const current = computed(
  () =>
    SUPPORTED_LOCALES.find((l) => l.code === locale.value) ||
    SUPPORTED_LOCALES[0],
)

function choose(code) {
  setLocale(code)
  open.value = false
}

function onClickOutside(e) {
  if (root.value && !root.value.contains(e.target)) open.value = false
}

onMounted(() => document.addEventListener('click', onClickOutside))
onBeforeUnmount(() => document.removeEventListener('click', onClickOutside))
</script>

<template>
  <div ref="root" class="lang" :class="{ 'is-open': open }">
    <button
      class="lang__btn"
      type="button"
      :aria-expanded="open"
      aria-haspopup="listbox"
      @click="open = !open"
    >
      <svg
        class="lang__globe"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.8"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c2.5 2.5 2.5 16 0 18M12 3c-2.5 2.5-2.5 16 0 18" />
      </svg>
      <span class="lang__label">{{ current.label }}</span>
      <svg
        class="lang__caret"
        width="12"
        height="12"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.2"
        aria-hidden="true"
      >
        <path d="M6 9l6 6 6-6" />
      </svg>
    </button>

    <transition name="lang-pop">
      <ul v-if="open" class="lang__menu" role="listbox">
        <li
          v-for="l in SUPPORTED_LOCALES"
          :key="l.code"
          role="option"
          :aria-selected="l.code === locale"
          class="lang__item"
          :class="{ 'is-active': l.code === locale }"
          @click="choose(l.code)"
        >
          {{ l.label }}
        </li>
      </ul>
    </transition>
  </div>
</template>

<style scoped>
.lang {
  position: relative;
}
.lang__btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 10px;
  border-radius: var(--radius-s);
  color: var(--c-ink-2);
  font-size: 14px;
  font-weight: 600;
  transition: background var(--t-fast), color var(--t-fast);
}
.lang__btn:hover {
  background: var(--c-bg-soft);
  color: var(--c-primary);
}
.lang__globe {
  flex-shrink: 0;
}
.lang__caret {
  transition: transform var(--t-fast);
  opacity: 0.6;
}
.lang.is-open .lang__caret {
  transform: rotate(180deg);
}

.lang__menu {
  position: absolute;
  top: calc(100% + 8px);
  inset-inline-end: 0;
  min-width: 148px;
  background: #fff;
  border: 1px solid var(--c-line);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  padding: 6px;
  z-index: 200;
}
.lang__item {
  padding: 9px 14px;
  border-radius: var(--radius-s);
  font-size: 14px;
  font-weight: 500;
  color: var(--c-text);
  cursor: pointer;
  transition: background var(--t-fast), color var(--t-fast);
  white-space: nowrap;
}
.lang__item:hover {
  background: var(--c-bg-soft);
  color: var(--c-ink);
}
.lang__item.is-active {
  color: var(--c-primary);
  font-weight: 700;
  background: var(--c-primary-soft);
}

.lang-pop-enter-active,
.lang-pop-leave-active {
  transition: opacity 0.16s var(--ease), transform 0.16s var(--ease);
}
.lang-pop-enter-from,
.lang-pop-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>
