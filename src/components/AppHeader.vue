<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useSettings } from '@/composables/useSettings'
import request from '@/utils/request'
import LangSwitcher from './LangSwitcher.vue'

const { t, locale } = useI18n()
const route = useRoute()
const router = useRouter()
const { settings } = useSettings()

// page-local search placeholder (zh / everything-else-en, matching site convention)
const searchPlaceholder = computed(() =>
  locale.value === 'zh' ? '搜索产品名称 / 型号…' : 'Search products by name / model…',
)

// Product categories for the Products nav dropdown (localized; reloaded on lang change).
const categories = ref([])
async function loadCategories() {
  try {
    const data = await request.get('/categories')
    categories.value = Array.isArray(data) ? data : []
  } catch {
    categories.value = []
  }
}

const navItems = computed(() => [
  { to: '/', key: 'nav.home' },
  { to: '/about', key: 'nav.about' },
  { to: '/products', key: 'nav.products', menu: categories.value },
  { to: '/service', key: 'nav.service' },
  { to: '/cases', key: 'nav.cases' },
  { to: '/news', key: 'nav.news' },
  { to: '/contact', key: 'nav.contact' },
])

const scrolled = ref(false)
const mobileOpen = ref(false)

// ---- search (expandable inline box, desktop + mobile) ----
const searchOpen = ref(false)
const searchTerm = ref('')
const searchInput = ref(null) // desktop input ref (for autofocus)

async function openSearch() {
  searchOpen.value = true
  await nextTick()
  searchInput.value?.focus()
}
function closeSearch() {
  searchOpen.value = false
  searchTerm.value = ''
}
function submitSearch() {
  const kw = searchTerm.value.trim()
  if (!kw) return // empty term: do nothing, stay open
  router.push({ path: '/products', query: { keyword: kw } })
  searchOpen.value = false
  searchTerm.value = ''
  mobileOpen.value = false
}

function onScroll() {
  scrolled.value = window.scrollY > 8
}
onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  loadCategories()
})
// reload localized category names when language changes
watch(locale, loadCategories)
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))

// Close mobile drawer + search on route change; lock body scroll while open.
watch(
  () => route.fullPath,
  () => {
    mobileOpen.value = false
    searchOpen.value = false
  },
)
watch(mobileOpen, (v) => {
  document.body.style.overflow = v ? 'hidden' : ''
})
onBeforeUnmount(() => {
  document.body.style.overflow = ''
})
</script>

<template>
  <header class="hdr" :class="{ 'is-scrolled': scrolled }">
    <div class="container hdr__inner">
      <!-- Logo -->
      <router-link to="/" class="hdr__logo" aria-label="Skyboom home">
        <img
          v-if="settings.logo"
          :src="settings.logo"
          :alt="settings.site_name"
          class="hdr__logo-img"
        />
        <span v-else class="hdr__logo-text">
          <span class="hdr__logo-mark">S</span>
          {{ settings.site_name }}
        </span>
      </router-link>

      <!-- Desktop nav -->
      <nav class="hdr__nav" aria-label="Primary">
        <div
          v-for="item in navItems"
          :key="item.to"
          class="hdr__nav-item"
          :class="{ 'has-menu': item.menu && item.menu.length }"
        >
          <router-link
            :to="item.to"
            class="hdr__link"
            :class="{
              'is-active':
                route.path === item.to ||
                (item.menu && route.path.startsWith('/products')),
            }"
          >
            {{ t(item.key) }}
            <svg
              v-if="item.menu && item.menu.length"
              class="hdr__caret"
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.6"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </router-link>

          <!-- Products mega-dropdown (categories) -->
          <div v-if="item.menu && item.menu.length" class="hdr__dropdown">
            <router-link
              v-for="c in item.menu"
              :key="c.id"
              :to="`/products?category_id=${c.id}`"
              class="hdr__drop-item"
            >
              <img
                v-if="c.cover"
                :src="c.cover"
                :alt="c.name"
                class="hdr__drop-thumb"
                loading="lazy"
              />
              <span class="hdr__drop-text">
                <span class="hdr__drop-name">{{ c.name }}</span>
                <span v-if="c.summary" class="hdr__drop-sum">{{ c.summary }}</span>
              </span>
            </router-link>
            <router-link to="/products" class="hdr__drop-all">
              {{ t('actions.viewAll') }}
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </router-link>
          </div>
        </div>
      </nav>

      <!-- Right actions -->
      <div class="hdr__actions">
        <!-- Search: icon toggles an inline-expanding input -->
        <form
          class="hdr__search"
          :class="{ 'is-open': searchOpen }"
          role="search"
          @submit.prevent="submitSearch"
        >
          <input
            ref="searchInput"
            v-model="searchTerm"
            class="hdr__search-input"
            type="search"
            :placeholder="searchPlaceholder"
            :aria-label="t('actions.search')"
            :tabindex="searchOpen ? 0 : -1"
            enterkeyhint="search"
            @keydown.esc="closeSearch"
          />
          <button
            class="hdr__icon-btn hdr__search-btn"
            type="button"
            :aria-label="t('actions.search')"
            :aria-expanded="searchOpen"
            @click="searchOpen ? submitSearch() : openSearch()"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.9"
              stroke-linecap="round"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="M21 21l-4.3-4.3" />
            </svg>
          </button>
        </form>

        <LangSwitcher class="hdr__lang" />

        <router-link to="/contact" class="btn btn--primary hdr__cta">
          {{ t('actions.contactUs') }}
        </router-link>

        <!-- Hamburger -->
        <button
          class="hdr__burger"
          type="button"
          :class="{ 'is-open': mobileOpen }"
          :aria-label="mobileOpen ? 'Close menu' : 'Open menu'"
          :aria-expanded="mobileOpen"
          @click="mobileOpen = !mobileOpen"
        >
          <span></span><span></span><span></span>
        </button>
      </div>
    </div>

    <!-- Mobile drawer -->
    <transition name="drawer">
      <div v-if="mobileOpen" class="hdr__mobile">
        <!-- Mobile search entry -->
        <form class="hdr__mobile-search" role="search" @submit.prevent="submitSearch">
          <input
            v-model="searchTerm"
            class="hdr__mobile-search-input"
            type="search"
            :placeholder="searchPlaceholder"
            :aria-label="t('actions.search')"
            enterkeyhint="search"
          />
          <button
            class="hdr__mobile-search-btn"
            type="submit"
            :aria-label="t('actions.search')"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.9"
              stroke-linecap="round"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="M21 21l-4.3-4.3" />
            </svg>
          </button>
        </form>
        <nav class="hdr__mobile-nav">
          <router-link
            v-for="item in navItems"
            :key="item.to"
            :to="item.to"
            class="hdr__mobile-link"
            :class="{ 'is-active': route.path === item.to }"
          >
            {{ t(item.key) }}
          </router-link>
        </nav>
        <router-link to="/contact" class="btn btn--primary hdr__mobile-cta">
          {{ t('actions.contactUs') }}
        </router-link>
      </div>
    </transition>
    <transition name="fade">
      <div v-if="mobileOpen" class="hdr__backdrop" @click="mobileOpen = false" />
    </transition>
  </header>
</template>

<style scoped>
.hdr {
  position: sticky;
  top: 0;
  z-index: 100;
  background: rgba(255, 255, 255, 0.86);
  backdrop-filter: saturate(180%) blur(12px);
  -webkit-backdrop-filter: saturate(180%) blur(12px);
  border-bottom: 1px solid transparent;
  transition: box-shadow var(--t), border-color var(--t), background var(--t);
}
.hdr.is-scrolled {
  background: rgba(255, 255, 255, 0.96);
  border-bottom-color: var(--c-line);
  box-shadow: var(--shadow-s);
}
.hdr__inner {
  height: var(--header-h);
  display: flex;
  align-items: center;
  gap: 24px;
}

/* logo */
.hdr__logo {
  flex-shrink: 0;
  display: flex;
  align-items: center;
}
.hdr__logo-img {
  height: 40px;
  width: auto;
}
.hdr__logo-text {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-size: 21px;
  font-weight: 800;
  color: var(--c-ink);
  letter-spacing: -0.02em;
}
.hdr__logo-mark {
  display: inline-grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 9px;
  background: linear-gradient(135deg, var(--c-primary), var(--c-primary-l));
  color: #fff;
  font-size: 20px;
  font-weight: 900;
  box-shadow: 0 6px 16px rgba(255, 106, 0, 0.32);
}

/* desktop nav */
.hdr__nav {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-inline-start: auto;
}
.hdr__nav-item {
  position: relative;
  display: flex;
  align-items: center;
}
.hdr__link {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 8px 14px;
  font-size: 15px;
  font-weight: 600;
  color: var(--c-ink-2);
  border-radius: var(--radius-s);
  transition: color var(--t-fast);
}
.hdr__caret {
  transition: transform var(--t-fast);
}
.hdr__nav-item.has-menu:hover .hdr__caret {
  transform: rotate(180deg);
}

/* products dropdown */
.hdr__dropdown {
  position: absolute;
  top: 100%;
  left: 50%;
  transform: translateX(-50%) translateY(10px);
  min-width: 340px;
  background: #fff;
  border: 1px solid var(--c-line);
  border-radius: var(--radius);
  box-shadow: var(--shadow-l);
  padding: 10px;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity var(--t-fast), transform var(--t-fast),
    visibility var(--t-fast);
  z-index: 50;
}
/* invisible hover bridge so the panel doesn't vanish crossing the gap */
.hdr__dropdown::before {
  content: '';
  position: absolute;
  top: -12px;
  left: 0;
  right: 0;
  height: 12px;
}
.hdr__nav-item.has-menu:hover .hdr__dropdown {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
  transform: translateX(-50%) translateY(4px);
}
.hdr__drop-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 9px 12px;
  border-radius: var(--radius-s);
  transition: background var(--t-fast);
}
.hdr__drop-item:hover {
  background: var(--c-bg-soft);
}
.hdr__drop-thumb {
  flex-shrink: 0;
  width: 46px;
  height: 46px;
  border-radius: 8px;
  object-fit: cover;
  background: var(--c-bg-soft);
}
.hdr__drop-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.hdr__drop-name {
  font-size: 14.5px;
  font-weight: 600;
  color: var(--c-ink);
  transition: color var(--t-fast);
}
.hdr__drop-item:hover .hdr__drop-name {
  color: var(--c-primary);
}
.hdr__drop-sum {
  max-width: 250px;
  font-size: 12.5px;
  color: var(--c-text-2);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.hdr__drop-all {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  margin-top: 6px;
  padding: 11px;
  border-top: 1px solid var(--c-line-2);
  font-size: 13.5px;
  font-weight: 700;
  color: var(--c-primary);
  transition: gap var(--t-fast);
}
.hdr__drop-all:hover {
  gap: 10px;
}
.hdr__link::after {
  content: '';
  position: absolute;
  left: 14px;
  right: 14px;
  bottom: 2px;
  height: 2px;
  background: var(--c-primary);
  border-radius: 2px;
  transform: scaleX(0);
  transform-origin: center;
  transition: transform var(--t);
}
.hdr__link:hover {
  color: var(--c-primary);
}
.hdr__link:hover::after,
.hdr__link.is-active::after {
  transform: scaleX(1);
}
.hdr__link.is-active {
  color: var(--c-primary);
}

/* actions */
.hdr__actions {
  display: flex;
  align-items: center;
  gap: 6px;
}
.hdr__icon-btn {
  display: inline-grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: var(--radius-s);
  color: var(--c-ink-2);
  transition: background var(--t-fast), color var(--t-fast);
}
.hdr__icon-btn:hover {
  background: var(--c-bg-soft);
  color: var(--c-primary);
}
.hdr__cta {
  padding: 10px 20px;
  font-size: 14px;
}

/* search (inline-expanding) */
.hdr__search {
  display: flex;
  align-items: center;
  position: relative;
}
.hdr__search-input {
  width: 0;
  padding: 0;
  border: 1.5px solid transparent;
  border-radius: 999px;
  background: var(--c-bg-soft);
  font-size: 14px;
  color: var(--c-ink);
  opacity: 0;
  pointer-events: none;
  transition: width var(--t), opacity var(--t-fast), padding var(--t),
    border-color var(--t-fast), background var(--t-fast);
}
.hdr__search.is-open .hdr__search-input {
  width: min(240px, 52vw);
  /* leave room on the right for the inline search button */
  padding: 9px 42px 9px 16px;
  opacity: 1;
  pointer-events: auto;
  border-color: var(--c-line);
}
.hdr__search-input::placeholder {
  color: var(--c-text-2);
}
.hdr__search.is-open .hdr__search-input:focus {
  outline: none;
  border-color: var(--c-primary);
  background: #fff;
  box-shadow: 0 0 0 3px rgba(255, 106, 0, 0.14);
}
/* hide the native search clear (X) — we use our own collapse UX */
.hdr__search-input::-webkit-search-cancel-button {
  -webkit-appearance: none;
  appearance: none;
}
.hdr__search-btn {
  position: relative;
  z-index: 1;
}
.hdr__search.is-open .hdr__search-btn {
  position: absolute;
  inset-inline-end: 2px;
  color: var(--c-primary);
}

/* hamburger (hidden on desktop) */
.hdr__burger {
  display: none;
  flex-direction: column;
  justify-content: center;
  gap: 5px;
  width: 40px;
  height: 40px;
  padding: 9px;
  border-radius: var(--radius-s);
}
.hdr__burger span {
  display: block;
  height: 2px;
  width: 100%;
  background: var(--c-ink);
  border-radius: 2px;
  transition: transform var(--t), opacity var(--t-fast);
}
.hdr__burger.is-open span:nth-child(1) {
  transform: translateY(7px) rotate(45deg);
}
.hdr__burger.is-open span:nth-child(2) {
  opacity: 0;
}
.hdr__burger.is-open span:nth-child(3) {
  transform: translateY(-7px) rotate(-45deg);
}

/* mobile drawer */
.hdr__mobile {
  position: absolute;
  top: var(--header-h);
  inset-inline: 0;
  background: #fff;
  border-bottom: 1px solid var(--c-line);
  box-shadow: var(--shadow);
  padding: 16px 18px 22px;
  z-index: 99;
}
.hdr__mobile-nav {
  display: flex;
  flex-direction: column;
}
.hdr__mobile-link {
  padding: 14px 8px;
  font-size: 16px;
  font-weight: 600;
  color: var(--c-ink-2);
  border-bottom: 1px solid var(--c-line-2);
}
.hdr__mobile-link.is-active {
  color: var(--c-primary);
}
.hdr__mobile-cta {
  width: 100%;
  margin-top: 18px;
}

/* mobile drawer search */
.hdr__mobile-search {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 14px;
  padding: 6px 6px 6px 16px;
  border: 1.5px solid var(--c-line);
  border-radius: 999px;
  background: var(--c-bg-soft);
  transition: border-color var(--t-fast), box-shadow var(--t-fast), background var(--t-fast);
}
.hdr__mobile-search:focus-within {
  border-color: var(--c-primary);
  background: #fff;
  box-shadow: 0 0 0 3px rgba(255, 106, 0, 0.14);
}
.hdr__mobile-search-input {
  flex: 1;
  min-width: 0;
  border: none;
  background: transparent;
  font-size: 15px;
  color: var(--c-ink);
}
.hdr__mobile-search-input:focus {
  outline: none;
}
.hdr__mobile-search-input::placeholder {
  color: var(--c-text-2);
}
.hdr__mobile-search-input::-webkit-search-cancel-button {
  -webkit-appearance: none;
  appearance: none;
}
.hdr__mobile-search-btn {
  display: inline-grid;
  place-items: center;
  flex-shrink: 0;
  width: 38px;
  height: 38px;
  border-radius: 999px;
  background: var(--c-primary);
  color: #fff;
  box-shadow: 0 6px 16px rgba(255, 106, 0, 0.28);
  transition: filter var(--t-fast);
}
.hdr__mobile-search-btn:hover {
  filter: brightness(1.06);
}
.hdr__backdrop {
  position: fixed;
  inset: var(--header-h) 0 0;
  background: rgba(20, 24, 31, 0.4);
  z-index: 98;
}

.drawer-enter-active,
.drawer-leave-active {
  transition: opacity 0.22s var(--ease), transform 0.22s var(--ease);
}
.drawer-enter-from,
.drawer-leave-to {
  opacity: 0;
  transform: translateY(-12px);
}

/* ---------- responsive ---------- */
@media (max-width: 1024px) {
  .hdr__nav,
  .hdr__cta {
    display: none;
  }
  .hdr__burger {
    display: flex;
  }
  .hdr__inner {
    gap: 12px;
  }
  .hdr__logo {
    margin-inline-end: auto;
  }
}
@media (max-width: 480px) {
  .hdr__logo-text {
    font-size: 18px;
  }
  .hdr__lang :deep(.lang__label) {
    display: none;
  }
}
</style>
