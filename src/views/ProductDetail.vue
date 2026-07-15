<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import request from '@/utils/request'
import { getLocale } from '@/i18n'

const route = useRoute()
const router = useRouter()
const { t, locale } = useI18n()

// ---- page-local micro i18n ----
const L = {
  zh: {
    crumbHome: '首页',
    crumbProducts: '产品中心',
    specs: '规格参数',
    description: '产品详情',
    recommends: '相关产品',
    inquiry: '联系询价',
    viewDetail: '查看详情',
    backToList: '返回产品中心',
    notFound: '未找到该产品',
    notFoundDesc: '该产品可能已下架或链接有误。',
    loadFailed: '加载失败，请稍后重试',
    retry: '重新加载',
  },
  en: {
    crumbHome: 'Home',
    crumbProducts: 'Products',
    specs: 'Specifications',
    description: 'Product Details',
    recommends: 'Related Products',
    inquiry: 'Request a Quote',
    viewDetail: 'View Detail',
    backToList: 'Back to Products',
    notFound: 'Product Not Found',
    notFoundDesc: 'This product may have been removed or the link is invalid.',
    loadFailed: 'Failed to load, please try again later',
    retry: 'Reload',
  },
}
// zh shows Chinese; everything else (en/ru/ar) falls back to English,
// matching the site-wide convention of English placeholders for ru/ar.
const cur = computed(() => (locale.value === 'zh' ? L.zh : L.en))
const tt = (k) => cur.value[k]

// ---- state ----
const product = ref(null)
const loading = ref(true)
const error = ref(false)
const notFound = ref(false)
const activeImg = ref(0)

const gallery = computed(() => {
  const p = product.value
  if (!p) return []
  const imgs = Array.isArray(p.images) ? p.images.filter(Boolean) : []
  if (imgs.length) return imgs
  return p.cover ? [p.cover] : []
})
const mainImage = computed(() => gallery.value[activeImg.value] || gallery.value[0] || '')

async function loadProduct() {
  const id = route.params.id
  loading.value = true
  error.value = false
  notFound.value = false
  product.value = null
  activeImg.value = 0
  try {
    const data = await request.get('/products/' + id)
    if (!data || !data.id) {
      notFound.value = true
    } else {
      product.value = data
      // nicer SEO title: use the actual product name once loaded
      if (data.name) document.title = `${data.name} | 天舶重工 Skyboom`
    }
  } catch (e) {
    console.error('[product-detail] load failed:', e)
    // Treat "not found" as a friendly empty state, everything else as an error.
    // Backend envelope returns business code 10002 (NOT_FOUND) for a missing
    // product (HTTP 200); a hard HTTP 404 is also possible.
    const bizCode = e?.code ?? e?.payload?.code
    const httpStatus = e?.response?.status
    if (bizCode === 10002 || bizCode === 404 || httpStatus === 404) {
      notFound.value = true
    } else {
      error.value = true
    }
  } finally {
    loading.value = false
  }
}

function selectImg(i) {
  activeImg.value = i
}
function goInquiry() {
  router.push('/contact')
}
function onImgError(e) {
  e.target.classList.add('is-broken')
}

// reload when route id changes (e.g. clicking a related product)
watch(
  () => route.params.id,
  (newId, oldId) => {
    if (newId && newId !== oldId) loadProduct()
  },
)
// re-fetch on language change (server-localized data)
watch(
  () => getLocale(),
  () => loadProduct(),
)

onMounted(loadProduct)
</script>

<template>
  <div class="detail-page">
    <!-- ================= LOADING ================= -->
    <div v-if="loading" class="container detail-loading">
      <div class="detail-loading__hero">
        <div class="sk sk--gallery"></div>
        <div class="detail-loading__info">
          <div class="sk sk--line sk--w40"></div>
          <div class="sk sk--line sk--title"></div>
          <div class="sk sk--line"></div>
          <div class="sk sk--line sk--w80"></div>
          <div class="sk sk--btn"></div>
        </div>
      </div>
    </div>

    <!-- ================= NOT FOUND ================= -->
    <section v-else-if="notFound" class="state-page">
      <div class="container state-page__inner">
        <svg class="state-page__icon" width="72" height="72" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3M8 11h6" /></svg>
        <h1 class="state-page__title">{{ tt('notFound') }}</h1>
        <p class="state-page__desc">{{ tt('notFoundDesc') }}</p>
        <router-link to="/products" class="btn btn--primary">{{ tt('backToList') }}</router-link>
      </div>
    </section>

    <!-- ================= ERROR ================= -->
    <section v-else-if="error" class="state-page">
      <div class="container state-page__inner">
        <p class="state-page__desc">{{ tt('loadFailed') }}</p>
        <button class="btn btn--outline" @click="loadProduct">{{ tt('retry') }}</button>
      </div>
    </section>

    <!-- ================= CONTENT ================= -->
    <template v-else-if="product">
      <!-- breadcrumb -->
      <nav class="crumb" aria-label="breadcrumb">
        <div class="container crumb__inner">
          <router-link to="/" class="crumb__link">{{ tt('crumbHome') }}</router-link>
          <span class="crumb__sep">/</span>
          <router-link to="/products" class="crumb__link">{{ tt('crumbProducts') }}</router-link>
          <template v-if="product.category">
            <span class="crumb__sep">/</span>
            <router-link to="/products" class="crumb__link">{{ product.category.name }}</router-link>
          </template>
          <span class="crumb__sep">/</span>
          <span class="crumb__current">{{ product.name }}</span>
        </div>
      </nav>

      <!-- hero: gallery + info -->
      <section class="hero-block">
        <div class="container hero-block__grid">
          <!-- gallery -->
          <div class="gallery" v-reveal>
            <div class="gallery__main">
              <img
                :src="mainImage"
                :alt="product.name"
                @error="onImgError"
              />
            </div>
            <div v-if="gallery.length > 1" class="gallery__thumbs">
              <button
                v-for="(img, i) in gallery"
                :key="i"
                class="gallery__thumb"
                :class="{ 'is-active': i === activeImg }"
                @click="selectImg(i)"
              >
                <img :src="img" :alt="`${product.name} ${i + 1}`" @error="onImgError" />
              </button>
            </div>
          </div>

          <!-- info -->
          <div class="info" v-reveal="120">
            <span v-if="product.category" class="info__cat">{{ product.category.name }}</span>
            <h1 class="info__title">{{ product.name }}</h1>
            <div v-if="product.model_no" class="info__model">
              <span class="info__model-label">Model</span>
              <span class="info__model-val">{{ product.model_no }}</span>
            </div>
            <p v-if="product.summary" class="info__summary">{{ product.summary }}</p>

            <!-- quick specs preview -->
            <ul v-if="product.specs && product.specs.length" class="info__specs">
              <li v-for="(s, i) in product.specs.slice(0, 4)" :key="i">
                <span class="info__specs-label">{{ s.label }}</span>
                <span class="info__specs-val">{{ s.value }}</span>
              </li>
            </ul>

            <div class="info__actions">
              <button class="btn btn--primary info__cta" @click="goInquiry">
                {{ tt('inquiry') }}
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- specs table -->
      <section v-if="product.specs && product.specs.length" class="section section--soft">
        <div class="container">
          <div class="block-head" v-reveal>
            <span class="block-head__bar"></span>
            <h2>{{ tt('specs') }}</h2>
          </div>
          <div class="spec-table" v-reveal="80">
            <div
              v-for="(s, i) in product.specs"
              :key="i"
              class="spec-row"
            >
              <div class="spec-row__label">{{ s.label }}</div>
              <div class="spec-row__value">{{ s.value }}</div>
            </div>
          </div>
        </div>
      </section>

      <!-- rich description -->
      <section v-if="product.description" class="section">
        <div class="container">
          <div class="block-head" v-reveal>
            <span class="block-head__bar"></span>
            <h2>{{ tt('description') }}</h2>
          </div>
          <div class="rich" v-reveal="80" v-html="product.description"></div>
        </div>
      </section>

      <!-- related products -->
      <section v-if="product.recommends && product.recommends.length" class="section section--soft">
        <div class="container">
          <div class="block-head" v-reveal>
            <span class="block-head__bar"></span>
            <h2>{{ tt('recommends') }}</h2>
          </div>
          <div class="rec-grid">
            <router-link
              v-for="(r, i) in product.recommends"
              :key="r.id"
              :to="`/products/${r.id}`"
              class="rec-card"
              v-reveal="i * 80"
            >
              <div class="rec-card__media">
                <img :src="r.cover" :alt="r.name" loading="lazy" @error="onImgError" />
              </div>
              <div class="rec-card__body">
                <h3 class="rec-card__title">{{ r.name }}</h3>
                <span v-if="r.model_no" class="rec-card__model">{{ r.model_no }}</span>
                <p class="rec-card__summary">{{ r.summary }}</p>
                <span class="link-more rec-card__more">
                  {{ tt('viewDetail') }}
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                </span>
              </div>
            </router-link>
          </div>
        </div>
      </section>
    </template>
  </div>
</template>

<style scoped>
/* ================= BREADCRUMB ================= */
.crumb {
  background: var(--c-bg-soft);
  border-bottom: 1px solid var(--c-line);
}
.crumb__inner {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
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
  max-width: 320px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* ================= HERO BLOCK ================= */
.hero-block {
  padding: clamp(40px, 6vw, 72px) 0;
}
.hero-block__grid {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
  gap: clamp(32px, 5vw, 64px);
  align-items: start;
}

/* gallery */
.gallery__main {
  aspect-ratio: 4 / 3;
  border-radius: var(--radius);
  overflow: hidden;
  background: var(--c-bg-soft);
  border: 1px solid var(--c-line);
}
.gallery__main img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.gallery__main img.is-broken {
  opacity: 0;
}
.gallery__thumbs {
  display: flex;
  gap: 14px;
  margin-top: 16px;
  flex-wrap: wrap;
}
.gallery__thumb {
  width: 88px;
  height: 66px;
  border-radius: var(--radius-s);
  overflow: hidden;
  border: 2px solid var(--c-line);
  background: var(--c-bg-soft);
  padding: 0;
  transition: border-color var(--t-fast), transform var(--t-fast);
}
.gallery__thumb:hover {
  transform: translateY(-2px);
}
.gallery__thumb.is-active {
  border-color: var(--c-primary);
}
.gallery__thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* info */
.info__cat {
  display: inline-block;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--c-primary);
  margin-bottom: 16px;
}
.info__title {
  font-size: clamp(26px, 3.6vw, 40px);
  line-height: 1.15;
  margin-bottom: 18px;
}
.info__model {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 22px;
}
.info__model-label {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--c-text-2);
}
.info__model-val {
  padding: 5px 14px;
  border-radius: var(--radius-s);
  background: var(--c-primary-soft);
  color: var(--c-primary-d);
  font-weight: 700;
  font-size: 15px;
  letter-spacing: 0.03em;
}
.info__summary {
  font-size: 16px;
  line-height: 1.75;
  color: var(--c-text);
  margin-bottom: 26px;
}
.info__specs {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1px;
  background: var(--c-line);
  border: 1px solid var(--c-line);
  border-radius: var(--radius);
  overflow: hidden;
  margin-bottom: 30px;
}
.info__specs li {
  background: #fff;
  padding: 16px 18px;
}
.info__specs-label {
  display: block;
  font-size: 13px;
  color: var(--c-text-2);
  margin-bottom: 5px;
}
.info__specs-val {
  display: block;
  font-size: 16px;
  font-weight: 700;
  color: var(--c-ink);
}
.info__cta {
  padding: 15px 32px;
  font-size: 16px;
}
.info__cta svg {
  transition: transform var(--t-fast);
}
.info__cta:hover svg {
  transform: translateX(4px);
}
[dir='rtl'] .info__cta svg {
  transform: scaleX(-1);
}
[dir='rtl'] .info__cta:hover svg {
  transform: translateX(-4px) scaleX(-1);
}

/* ================= SECTION BLOCK HEAD ================= */
.block-head {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 32px;
}
.block-head__bar {
  width: 5px;
  height: 26px;
  border-radius: 3px;
  background: var(--c-primary);
}
.block-head h2 {
  font-size: clamp(22px, 3vw, 30px);
}

/* ================= SPEC TABLE ================= */
.spec-table {
  border: 1px solid var(--c-line);
  border-radius: var(--radius);
  overflow: hidden;
  background: #fff;
}
.spec-row {
  display: grid;
  grid-template-columns: 280px 1fr;
}
.spec-row:nth-child(odd) {
  background: var(--c-bg-soft);
}
.spec-row:not(:last-child) {
  border-bottom: 1px solid var(--c-line);
}
.spec-row__label {
  padding: 16px 26px;
  font-weight: 600;
  color: var(--c-ink-2);
  border-inline-end: 1px solid var(--c-line);
  font-size: 15px;
}
.spec-row__value {
  padding: 16px 26px;
  color: var(--c-text);
  font-size: 15px;
}

/* ================= RICH TEXT ================= */
.rich {
  font-size: 16px;
  line-height: 1.85;
  color: var(--c-text);
  max-width: 920px;
}
.rich :deep(h1),
.rich :deep(h2),
.rich :deep(h3),
.rich :deep(h4) {
  color: var(--c-ink);
  margin: 1.6em 0 0.7em;
  line-height: 1.3;
}
.rich :deep(h2) { font-size: 1.5em; }
.rich :deep(h3) { font-size: 1.25em; }
.rich :deep(p) {
  margin: 0 0 1.1em;
}
.rich :deep(p:last-child) {
  margin-bottom: 0;
}
.rich :deep(img) {
  max-width: 100%;
  height: auto;
  border-radius: var(--radius);
  margin: 1.2em 0;
  display: block;
}
.rich :deep(ul),
.rich :deep(ol) {
  margin: 0 0 1.1em;
  padding-inline-start: 1.4em;
  list-style: revert;
}
.rich :deep(li) {
  margin-bottom: 0.5em;
}
.rich :deep(a) {
  color: var(--c-primary);
  text-decoration: underline;
}
.rich :deep(strong) {
  color: var(--c-ink);
  font-weight: 700;
}
.rich :deep(table) {
  width: 100%;
  border-collapse: collapse;
  margin: 1.2em 0;
}
.rich :deep(th),
.rich :deep(td) {
  border: 1px solid var(--c-line);
  padding: 10px 14px;
  text-align: start;
}
.rich :deep(blockquote) {
  margin: 1.2em 0;
  padding: 8px 20px;
  border-inline-start: 4px solid var(--c-primary);
  background: var(--c-bg-soft);
  color: var(--c-text-2);
}

/* ================= RELATED ================= */
.rec-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 26px;
}
.rec-card {
  display: flex;
  flex-direction: column;
  background: #fff;
  border: 1px solid var(--c-line);
  border-radius: var(--radius);
  overflow: hidden;
  cursor: pointer;
  transition: transform var(--t), box-shadow var(--t), border-color var(--t);
}
.rec-card:hover {
  transform: translateY(-8px);
  box-shadow: var(--shadow-l);
  border-color: transparent;
}
.rec-card__media {
  aspect-ratio: 4 / 3;
  overflow: hidden;
  background: var(--c-bg-soft);
}
.rec-card__media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.55s var(--ease);
}
.rec-card:hover .rec-card__media img {
  transform: scale(1.08);
}
.rec-card__media img.is-broken {
  opacity: 0;
}
.rec-card__body {
  padding: 20px 20px 22px;
  display: flex;
  flex-direction: column;
  flex: 1;
}
.rec-card__title {
  font-size: 16.5px;
  line-height: 1.35;
  margin-bottom: 8px;
  transition: color var(--t-fast);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.rec-card:hover .rec-card__title {
  color: var(--c-primary);
}
.rec-card__model {
  display: inline-block;
  align-self: flex-start;
  padding: 3px 10px;
  border-radius: var(--radius-s);
  background: var(--c-bg-soft);
  border: 1px solid var(--c-line);
  color: var(--c-text-2);
  font-size: 12px;
  font-weight: 600;
  margin-bottom: 12px;
}
.rec-card__summary {
  font-size: 13.5px;
  color: var(--c-text-2);
  line-height: 1.6;
  margin-bottom: 16px;
  flex: 1;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* ================= LOADING SKELETON ================= */
.detail-loading {
  padding: 56px 0;
}
.detail-loading__hero {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
  gap: clamp(32px, 5vw, 64px);
}
.detail-loading__info {
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding-top: 10px;
}
.sk {
  background: var(--c-line-2);
  border-radius: 8px;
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
.sk--gallery { aspect-ratio: 4 / 3; }
.sk--line { height: 16px; }
.sk--title { height: 38px; width: 75%; }
.sk--btn { height: 50px; width: 200px; margin-top: 10px; }
.sk--w40 { width: 40%; }
.sk--w80 { width: 80%; }

/* ================= STATE PAGE ================= */
.state-page {
  display: grid;
  place-items: center;
  min-height: calc(100vh - var(--header-h) - 200px);
  padding: 80px 0;
}
.state-page__inner {
  text-align: center;
  max-width: 520px;
}
.state-page__icon {
  color: var(--c-line);
  margin-bottom: 22px;
}
.state-page__title {
  font-size: clamp(26px, 4vw, 36px);
  margin-bottom: 14px;
}
.state-page__desc {
  color: var(--c-text-2);
  font-size: 17px;
  margin-bottom: 30px;
}

/* ================= RESPONSIVE ================= */
@media (max-width: 1100px) {
  .rec-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}
@media (max-width: 900px) {
  .hero-block__grid,
  .detail-loading__hero {
    grid-template-columns: 1fr;
    gap: 32px;
  }
  .info__title { margin-top: 4px; }
}
@media (max-width: 768px) {
  .rec-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .spec-row {
    grid-template-columns: 44% 1fr;
  }
  .spec-row__label,
  .spec-row__value {
    padding: 14px 16px;
  }
}
@media (max-width: 480px) {
  .rec-grid {
    grid-template-columns: 1fr;
  }
  .info__specs {
    grid-template-columns: 1fr;
  }
  .info__cta {
    width: 100%;
  }
}
</style>
