<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import request from '@/utils/request'
import { getLocale } from '@/i18n'

const route = useRoute()
const router = useRouter()
const { t, locale } = useI18n()

// ---- page-local micro i18n (avoid touching global locales) ----
const L = {
  zh: {
    crumbHome: '首页',
    crumbProducts: '产品中心',
    bannerTitle: '产品中心',
    bannerDesc: '全系列高空作业设备，覆盖剪叉、直臂、曲臂、桅柱灯塔等多种类型，为各类作业场景提供安全、稳定、高效的解决方案。',
    all: '全部',
    viewDetail: '查看详情',
    empty: '该分类下暂无产品',
    emptySearch: '未找到相关产品',
    loadFailed: '加载失败，请稍后重试',
    retry: '重新加载',
    prev: '上一页',
    next: '下一页',
    total: (n) => `共 ${n} 款产品`,
    searchResult: (kw, n) => `搜索“${kw}”的结果：${n} 个`,
    clearSearch: '清除',
  },
  en: {
    crumbHome: 'Home',
    crumbProducts: 'Products',
    bannerTitle: 'Products',
    bannerDesc: 'A full range of aerial work platforms — scissor, telescopic, articulating, mast lifts and tower lights — delivering safe, stable and efficient solutions for every working scenario.',
    all: 'All',
    viewDetail: 'View Detail',
    empty: 'No products in this category yet',
    emptySearch: 'No matching products found',
    loadFailed: 'Failed to load, please try again later',
    retry: 'Reload',
    prev: 'Prev',
    next: 'Next',
    total: (n) => `${n} products`,
    searchResult: (kw, n) => `Results for “${kw}”: ${n}`,
    clearSearch: 'Clear',
  },
}
// zh shows Chinese; everything else (en/ru/ar) falls back to English,
// matching the site-wide convention of English placeholders for ru/ar.
const cur = computed(() => (locale.value === 'zh' ? L.zh : L.en))
const tt = (k) => cur.value[k]

// ---- categories (filter tabs) ----
const categories = ref([])
const activeCat = ref(null) // null = all

// ---- search keyword (driven by ?keyword= from the header search) ----
const keyword = ref('') // '' = not searching

async function loadCategories() {
  try {
    const data = await request.get('/categories')
    categories.value = Array.isArray(data) ? data : []
  } catch (e) {
    console.error('[products] categories load failed:', e)
    categories.value = []
  }
}

// ---- products list ----
const list = ref([])
const total = ref(0)
const page = ref(1)
const perPage = ref(12)
const lastPage = ref(1)
const loading = ref(true)
const error = ref(false)

async function loadProducts() {
  loading.value = true
  error.value = false
  try {
    const params = { page: page.value, per_page: perPage.value }
    // keyword search takes precedence over category browsing
    if (keyword.value) {
      params.keyword = keyword.value
    } else if (activeCat.value != null) {
      params.category_id = activeCat.value
    }
    const data = await request.get('/products', { params })
    list.value = data?.list || []
    total.value = data?.total ?? 0
    lastPage.value = data?.last_page ?? 1
    page.value = data?.page ?? page.value
  } catch (e) {
    console.error('[products] list load failed:', e)
    error.value = true
    list.value = []
  } finally {
    loading.value = false
  }
}

// keep local filters in sync with the URL query:
//  - ?keyword= (header search) — takes precedence; clears category selection
//  - ?category_id= (deep-link from home category cards)
function syncFromQuery() {
  const kw = route.query.keyword
  keyword.value = typeof kw === 'string' ? kw.trim() : ''
  if (keyword.value) {
    activeCat.value = null
    return
  }
  const raw = route.query.category_id
  activeCat.value = raw != null && raw !== '' ? Number(raw) : null
}

function selectCategory(id) {
  // picking a category exits search mode
  if (activeCat.value === id && !keyword.value) return
  keyword.value = ''
  activeCat.value = id
  page.value = 1
  // reflect the active filter in the URL (shareable / back-button friendly)
  router.replace({ query: id != null ? { category_id: id } : {} })
  loadProducts()
}

// clear the active keyword search and return to full / category browsing
function clearSearch() {
  router.push({ path: '/products', query: {} })
}

// ---- pagination ----
const pages = computed(() => {
  const lp = lastPage.value
  if (lp <= 1) return []
  const arr = []
  for (let i = 1; i <= lp; i++) arr.push(i)
  return arr
})
function changePage(p) {
  if (p < 1 || p > lastPage.value || p === page.value) return
  page.value = p
  loadProducts()
  // scroll to grid top for nicer UX
  if (typeof window !== 'undefined') {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

function onImgError(e) {
  e.target.classList.add('is-broken')
}

// re-fetch on language change (data is server-localized)
watch(
  () => getLocale(),
  () => {
    loadCategories()
    loadProducts()
  },
)

// react to ?keyword= / ?category_id= changes from header search, deep-links,
// or browser back/forward navigation
watch(
  () => [route.query.keyword, route.query.category_id],
  () => {
    syncFromQuery()
    page.value = 1
    loadProducts()
  },
)

onMounted(() => {
  syncFromQuery()
  loadCategories()
  loadProducts()
})
</script>

<template>
  <div class="products-page">
    <!-- ================= PAGE BANNER ================= -->
    <section class="page-banner">
      <div class="page-banner__overlay"></div>
      <div class="container page-banner__inner">
        <span class="page-banner__eyebrow">{{ tt('crumbProducts') }}</span>
        <h1 class="page-banner__title">{{ tt('bannerTitle') }}</h1>
        <p class="page-banner__desc">{{ tt('bannerDesc') }}</p>
      </div>
    </section>

    <!-- ================= BREADCRUMB ================= -->
    <nav class="crumb" aria-label="breadcrumb">
      <div class="container crumb__inner">
        <router-link to="/" class="crumb__link">{{ tt('crumbHome') }}</router-link>
        <span class="crumb__sep">/</span>
        <span class="crumb__current">{{ tt('crumbProducts') }}</span>
      </div>
    </nav>

    <!-- ================= LIST ================= -->
    <section class="section list-section">
      <div class="container">
        <!-- category filter tabs -->
        <div class="filters" role="tablist">
          <button
            class="filter-chip"
            :class="{ 'is-active': activeCat === null }"
            @click="selectCategory(null)"
          >
            {{ tt('all') }}
          </button>
          <button
            v-for="c in categories"
            :key="c.id"
            class="filter-chip"
            :class="{ 'is-active': activeCat === c.id }"
            @click="selectCategory(c.id)"
          >
            {{ c.name }}
          </button>
        </div>

        <!-- search result bar (only while a keyword is active) -->
        <div v-if="keyword" class="search-bar">
          <span class="search-bar__label">
            {{ tt('searchResult')(keyword, total) }}
          </span>
          <button class="search-bar__clear" type="button" @click="clearSearch">
            {{ tt('clearSearch') }}
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
          </button>
        </div>

        <!-- count (category browsing only; search shows its own bar) -->
        <div v-if="!loading && !error && !keyword" class="list-count">
          {{ tt('total')(total) }}
        </div>

        <!-- skeleton -->
        <div v-if="loading" class="prod-grid">
          <div v-for="n in 8" :key="n" class="prod-card prod-card--skeleton">
            <div class="sk sk--media"></div>
            <div class="prod-card__body">
              <div class="sk sk--line sk--w60"></div>
              <div class="sk sk--line sk--w40"></div>
              <div class="sk sk--line"></div>
              <div class="sk sk--line sk--w80"></div>
            </div>
          </div>
        </div>

        <!-- error -->
        <div v-else-if="error" class="state-block">
          <p>{{ tt('loadFailed') }}</p>
          <button class="btn btn--outline" @click="loadProducts">{{ tt('retry') }}</button>
        </div>

        <!-- empty -->
        <div v-else-if="!list.length" class="state-block">
          <svg class="state-block__icon" width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" /><path d="M3.27 6.96 12 12.01l8.73-5.05M12 22.08V12" /></svg>
          <p>{{ keyword ? tt('emptySearch') : tt('empty') }}</p>
        </div>

        <!-- grid -->
        <div v-else class="prod-grid">
          <router-link
            v-for="(p, i) in list"
            :key="p.id"
            :to="`/products/${p.id}`"
            class="prod-card"
            v-reveal="(i % 4) * 80"
          >
            <div class="prod-card__media">
              <img :src="p.cover" :alt="p.name" loading="lazy" @error="onImgError" />
            </div>
            <div class="prod-card__body">
              <span v-if="p.category_name" class="prod-card__cat">{{ p.category_name }}</span>
              <h3 class="prod-card__title">{{ p.name }}</h3>
              <span v-if="p.model_no" class="prod-card__model">{{ p.model_no }}</span>
              <p class="prod-card__summary">{{ p.summary }}</p>
              <span class="link-more prod-card__more">
                {{ tt('viewDetail') }}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </span>
            </div>
          </router-link>
        </div>

        <!-- pagination -->
        <div v-if="!loading && !error && pages.length > 1" class="pager">
          <button
            class="pager__btn pager__nav"
            :disabled="page <= 1"
            @click="changePage(page - 1)"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
            <span>{{ tt('prev') }}</span>
          </button>
          <button
            v-for="p in pages"
            :key="p"
            class="pager__btn pager__num"
            :class="{ 'is-active': p === page }"
            @click="changePage(p)"
          >
            {{ p }}
          </button>
          <button
            class="pager__btn pager__nav"
            :disabled="page >= lastPage"
            @click="changePage(page + 1)"
          >
            <span>{{ tt('next') }}</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6" /></svg>
          </button>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* ================= PAGE BANNER ================= */
.page-banner {
  position: relative;
  background:
    radial-gradient(120% 160% at 0% 0%, rgba(255, 106, 0, 0.22), transparent 55%),
    linear-gradient(135deg, var(--c-bg-dark) 0%, var(--c-bg-dark-2) 100%);
  overflow: hidden;
}
.page-banner::before {
  /* subtle engineering grid texture */
  content: '';
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.04) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.04) 1px, transparent 1px);
  background-size: 48px 48px;
  mask-image: linear-gradient(120deg, #000, transparent 70%);
}
.page-banner__overlay {
  position: absolute;
  inset: 0;
  background: radial-gradient(80% 120% at 100% 100%, rgba(255, 106, 0, 0.1), transparent 60%);
}
.page-banner__inner {
  position: relative;
  padding: clamp(56px, 9vw, 96px) 24px clamp(48px, 8vw, 84px);
  max-width: 820px;
}
.page-banner__eyebrow {
  display: inline-block;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--c-primary-l);
  margin-bottom: 16px;
}
.page-banner__title {
  color: #fff;
  font-size: clamp(30px, 5vw, 52px);
  font-weight: 800;
  line-height: 1.1;
  margin-bottom: 18px;
}
.page-banner__desc {
  color: rgba(255, 255, 255, 0.72);
  font-size: clamp(15px, 1.8vw, 18px);
  line-height: 1.7;
  max-width: 680px;
}

/* ================= BREADCRUMB ================= */
.crumb {
  background: var(--c-bg-soft);
  border-bottom: 1px solid var(--c-line);
}
.crumb__inner {
  display: flex;
  align-items: center;
  gap: 10px;
  padding-top: 16px;
  padding-bottom: 16px;
  font-size: 14px;
}
.crumb__link {
  color: var(--c-text-2);
}
.crumb__link:hover {
  color: var(--c-primary);
}
.crumb__sep {
  color: var(--c-text-2);
  opacity: 0.6;
}
.crumb__current {
  color: var(--c-ink);
  font-weight: 600;
}

/* ================= FILTERS ================= */
.list-section {
  padding-top: 48px;
}
.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 14px;
}
.filter-chip {
  padding: 10px 22px;
  border-radius: 999px;
  background: #fff;
  border: 1.5px solid var(--c-line);
  color: var(--c-text);
  font-weight: 600;
  font-size: 14.5px;
  transition: background var(--t-fast), color var(--t-fast),
    border-color var(--t-fast), box-shadow var(--t-fast);
}
.filter-chip:hover {
  border-color: var(--c-primary);
  color: var(--c-primary);
}
.filter-chip.is-active {
  background: var(--c-primary);
  border-color: var(--c-primary);
  color: #fff;
  box-shadow: 0 8px 20px rgba(255, 106, 0, 0.28);
}

.list-count {
  font-size: 14px;
  color: var(--c-text-2);
  margin-bottom: 28px;
}

/* ================= SEARCH RESULT BAR ================= */
.search-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px;
  margin-bottom: 28px;
  padding: 14px 18px;
  background: var(--c-bg-soft);
  border: 1px solid var(--c-line);
  border-inline-start: 3px solid var(--c-primary);
  border-radius: var(--radius-s);
}
.search-bar__label {
  font-size: 15px;
  font-weight: 600;
  color: var(--c-ink);
}
.search-bar__clear {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin-inline-start: auto;
  padding: 7px 14px;
  border-radius: 999px;
  border: 1.5px solid var(--c-line);
  background: #fff;
  color: var(--c-text-2);
  font-size: 13.5px;
  font-weight: 600;
  transition: border-color var(--t-fast), color var(--t-fast), background var(--t-fast);
}
.search-bar__clear:hover {
  border-color: var(--c-primary);
  color: var(--c-primary);
}

/* ================= PRODUCT GRID ================= */
.prod-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 26px;
}
.prod-card {
  display: flex;
  flex-direction: column;
  background: #fff;
  border: 1px solid var(--c-line);
  border-radius: var(--radius);
  overflow: hidden;
  cursor: pointer;
  transition: transform var(--t), box-shadow var(--t), border-color var(--t);
}
.prod-card:hover {
  transform: translateY(-8px);
  box-shadow: var(--shadow-l);
  border-color: transparent;
}
.prod-card__media {
  aspect-ratio: 4 / 3;
  overflow: hidden;
  background: var(--c-bg-soft);
}
.prod-card__media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.55s var(--ease);
}
.prod-card:hover .prod-card__media img {
  transform: scale(1.08);
}
.prod-card__media img.is-broken {
  opacity: 0;
}
.prod-card__body {
  padding: 22px 22px 24px;
  display: flex;
  flex-direction: column;
  flex: 1;
}
.prod-card__cat {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--c-primary);
  margin-bottom: 10px;
}
.prod-card__title {
  font-size: 18px;
  line-height: 1.35;
  margin-bottom: 8px;
  transition: color var(--t-fast);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.prod-card:hover .prod-card__title {
  color: var(--c-primary);
}
.prod-card__model {
  display: inline-block;
  align-self: flex-start;
  padding: 3px 10px;
  border-radius: var(--radius-s);
  background: var(--c-bg-soft);
  border: 1px solid var(--c-line);
  color: var(--c-text-2);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.03em;
  margin-bottom: 14px;
}
.prod-card__summary {
  font-size: 14px;
  color: var(--c-text-2);
  line-height: 1.6;
  margin-bottom: 18px;
  flex: 1;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.prod-card__more {
  font-size: 14.5px;
}

/* ================= SKELETON ================= */
.prod-card--skeleton {
  cursor: default;
  pointer-events: none;
}
.sk {
  background: var(--c-line-2);
  border-radius: 6px;
  position: relative;
  overflow: hidden;
}
.sk::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.6), transparent);
  transform: translateX(-100%);
  animation: shimmer 1.4s infinite;
}
@keyframes shimmer {
  100% { transform: translateX(100%); }
}
.sk--media {
  aspect-ratio: 4 / 3;
  border-radius: 0;
}
.sk--line {
  height: 14px;
  margin: 0 22px;
}
.prod-card--skeleton .prod-card__body { gap: 12px; padding-top: 22px; }
.sk--w40 { width: 40%; }
.sk--w60 { width: 60%; }
.sk--w80 { width: 80%; }

/* ================= STATE BLOCKS ================= */
.state-block {
  text-align: center;
  padding: 72px 0;
  color: var(--c-text-2);
}
.state-block__icon {
  color: var(--c-line);
  margin-bottom: 18px;
}
.state-block p {
  font-size: 16px;
  margin-bottom: 18px;
}

/* ================= PAGINATION ================= */
.pager {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 52px;
}
.pager__btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 42px;
  height: 42px;
  padding: 0 14px;
  border-radius: var(--radius-s);
  border: 1.5px solid var(--c-line);
  background: #fff;
  color: var(--c-text);
  font-weight: 600;
  font-size: 14.5px;
  justify-content: center;
  transition: background var(--t-fast), color var(--t-fast), border-color var(--t-fast);
}
.pager__num {
  padding: 0;
}
.pager__btn:hover:not(:disabled):not(.is-active) {
  border-color: var(--c-primary);
  color: var(--c-primary);
}
.pager__num.is-active {
  background: var(--c-primary);
  border-color: var(--c-primary);
  color: #fff;
}
.pager__btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
[dir='rtl'] .pager__nav svg {
  transform: scaleX(-1);
}

/* ================= RESPONSIVE ================= */
@media (max-width: 1100px) {
  .prod-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}
@media (max-width: 768px) {
  .list-section { padding-top: 36px; }
  .prod-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 18px;
  }
  .prod-card__body { padding: 18px 18px 20px; }
}
@media (max-width: 480px) {
  .prod-grid {
    grid-template-columns: 1fr;
  }
  .pager__nav span { display: none; }
  .pager__nav { padding: 0; min-width: 42px; }
}
</style>
