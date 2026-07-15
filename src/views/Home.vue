<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import request from '@/utils/request'
import { getLocale } from '@/i18n'
import StatCounter from '@/components/StatCounter.vue'

const { t } = useI18n()

const loading = ref(true)
const error = ref(false)
const home = ref({
  banners: [],
  stats: {},
  categories: [],
  featured_products: [],
  news: [],
  cases: [],
})

async function loadHome() {
  loading.value = true
  error.value = false
  try {
    const data = await request.get('/home')
    home.value = {
      banners: data?.banners || [],
      stats: data?.stats || {},
      categories: data?.categories || [],
      featured_products: data?.featured_products || [],
      news: data?.news || [],
      cases: data?.cases || [],
    }
  } catch (e) {
    console.error('[home] load failed:', e)
    error.value = true
  } finally {
    loading.value = false
  }
}

// ---- hero carousel ----
const heroIndex = ref(0)
let heroTimer = null

const banners = computed(() => home.value.banners)

function goHero(i) {
  if (!banners.value.length) return
  heroIndex.value = (i + banners.value.length) % banners.value.length
  restartHero()
}
function nextHero() {
  goHero(heroIndex.value + 1)
}
function prevHero() {
  goHero(heroIndex.value - 1)
}
function startHero() {
  stopHero()
  if (banners.value.length > 1) {
    heroTimer = setInterval(() => {
      heroIndex.value = (heroIndex.value + 1) % banners.value.length
    }, 5500)
  }
}
function stopHero() {
  if (heroTimer) {
    clearInterval(heroTimer)
    heroTimer = null
  }
}
function restartHero() {
  startHero()
}
watch(banners, () => {
  heroIndex.value = 0
  startHero()
})

// ---- stats display rows (label + value from API stats) ----
const statRows = computed(() => {
  const s = home.value.stats || {}
  return [
    { key: 'year', value: s.year },
    { key: 'patents', value: s.patents },
    { key: 'countries', value: s.countries },
    { key: 'models', value: s.models },
  ].filter((r) => r.value != null && r.value !== '')
})

// ---- helpers ----
function formatDate(d) {
  if (!d) return ''
  // API returns "YYYY-MM-DD"; render localized.
  const date = new Date(d)
  if (Number.isNaN(date.getTime())) return d
  try {
    return new Intl.DateTimeFormat(getLocale() === 'zh' ? 'zh-CN' : getLocale(), {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(date)
  } catch {
    return d
  }
}

// graceful image fallback
function onImgError(e) {
  e.target.classList.add('is-broken')
}

// re-fetch on language change (data is server-localized)
watch(
  () => getLocale(),
  () => loadHome(),
)

onMounted(() => {
  loadHome()
})
onBeforeUnmount(() => stopHero())
</script>

<template>
  <div class="home">
    <!-- ================= HERO ================= -->
    <section
      class="hero"
      @mouseenter="stopHero"
      @mouseleave="startHero"
      aria-roledescription="carousel"
    >
      <div class="hero__viewport">
        <transition-group name="hero-slide" tag="div" class="hero__track">
          <div
            v-for="(b, i) in banners"
            v-show="i === heroIndex"
            :key="b.id ?? i"
            class="hero__slide"
          >
            <img
              class="hero__img"
              :src="b.image"
              :alt="b.title"
              @error="onImgError"
            />
            <div class="hero__overlay"></div>
            <div class="container hero__content">
              <div class="hero__text">
                <p v-if="b.subtitle" class="hero__subtitle">{{ b.subtitle }}</p>
                <h1 class="hero__title">{{ b.title }}</h1>
                <div class="hero__actions">
                  <router-link :to="b.link || '/products'" class="btn btn--primary">
                    {{ t('actions.learnMore') }}
                  </router-link>
                  <router-link to="/contact" class="btn btn--ghost">
                    {{ t('actions.contactUs') }}
                  </router-link>
                </div>
              </div>
            </div>
          </div>
        </transition-group>
      </div>

      <!-- controls -->
      <template v-if="banners.length > 1">
        <button class="hero__arrow hero__arrow--prev" @click="prevHero" aria-label="Previous">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
        </button>
        <button class="hero__arrow hero__arrow--next" @click="nextHero" aria-label="Next">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6" /></svg>
        </button>
        <div class="hero__dots">
          <button
            v-for="(b, i) in banners"
            :key="i"
            class="hero__dot"
            :class="{ 'is-active': i === heroIndex }"
            :aria-label="`Slide ${i + 1}`"
            @click="goHero(i)"
          />
        </div>
      </template>

      <!-- skeleton while loading first paint -->
      <div v-if="loading && !banners.length" class="hero__skeleton">
        <div class="container">
          <div class="sk sk--sub"></div>
          <div class="sk sk--title"></div>
          <div class="sk sk--title sk--short"></div>
        </div>
      </div>
    </section>

    <!-- ================= STATS WALL ================= -->
    <section v-if="statRows.length" class="stats">
      <div class="container">
        <div class="stats__grid">
          <div
            v-for="(row, i) in statRows"
            :key="row.key"
            class="stats__item"
            v-reveal="i * 80"
          >
            <div class="stats__num">
              <StatCounter :value="row.value" />
            </div>
            <div class="stats__label">{{ t(`home.stats.${row.key}`) }}</div>
          </div>
        </div>
      </div>
    </section>

    <!-- ================= CATEGORIES ================= -->
    <section v-if="home.categories.length" class="section">
      <div class="container">
        <div class="section-head" v-reveal>
          <span class="eyebrow">{{ t('home.categories.eyebrow') }}</span>
          <h2>{{ t('home.categories.title') }}</h2>
          <p>{{ t('home.categories.subtitle') }}</p>
        </div>
        <div class="cat-grid">
          <router-link
            v-for="(c, i) in home.categories"
            :key="c.id"
            :to="`/products?category_id=${c.id}`"
            class="cat-card"
            v-reveal="i * 80"
          >
            <div class="cat-card__media">
              <img :src="c.cover" :alt="c.name" loading="lazy" @error="onImgError" />
            </div>
            <div class="cat-card__body">
              <h3 class="cat-card__title">{{ c.name }}</h3>
              <p class="cat-card__summary">{{ c.summary }}</p>
              <span class="link-more">
                {{ t('actions.learnMore') }}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </span>
            </div>
          </router-link>
        </div>
      </div>
    </section>

    <!-- ================= FEATURED PRODUCTS ================= -->
    <section v-if="home.featured_products.length" class="section section--soft">
      <div class="container">
        <div class="section-head" v-reveal>
          <span class="eyebrow">{{ t('home.products.eyebrow') }}</span>
          <h2>{{ t('home.products.title') }}</h2>
          <p>{{ t('home.products.subtitle') }}</p>
        </div>
        <div class="prod-grid">
          <router-link
            v-for="(p, i) in home.featured_products"
            :key="p.id"
            :to="`/products/${p.id}`"
            class="prod-card"
            v-reveal="i * 80"
          >
            <div class="prod-card__media">
              <img :src="p.cover" :alt="p.name" loading="lazy" @error="onImgError" />
              <span v-if="p.model_no" class="prod-card__model">{{ p.model_no }}</span>
            </div>
            <div class="prod-card__body">
              <h3 class="prod-card__title">{{ p.name }}</h3>
              <p class="prod-card__summary">{{ p.summary }}</p>
              <span class="link-more">
                {{ t('actions.viewDetail') }}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </span>
            </div>
          </router-link>
        </div>
        <div class="prod-more">
          <router-link to="/products" class="btn btn--outline">
            {{ t('actions.viewAll') }}
          </router-link>
        </div>
      </div>
    </section>

    <!-- ================= WHY US ================= -->
    <section class="section why">
      <div class="container">
        <div class="section-head" v-reveal>
          <span class="eyebrow">{{ t('home.why.eyebrow') }}</span>
          <h2>{{ t('home.why.title') }}</h2>
          <p>{{ t('home.why.subtitle') }}</p>
        </div>
        <div class="why-grid">
          <div
            v-for="(item, i) in ['quality', 'rnd', 'global', 'support']"
            :key="item"
            class="why-card"
            v-reveal="i * 80"
          >
            <div class="why-card__icon">
              <!-- quality: shield -->
              <svg v-if="item === 'quality'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l8 3v6c0 5-3.5 8.5-8 11-4.5-2.5-8-6-8-11V5l8-3z" /><path d="M9 12l2 2 4-4" /></svg>
              <!-- rnd: bulb/gear -->
              <svg v-else-if="item === 'rnd'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4" /><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.2 1 2V17h6v-.3c0-.8.4-1.5 1-2A7 7 0 0 0 12 2z" /></svg>
              <!-- global: globe -->
              <svg v-else-if="item === 'global'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.6 2.7 2.6 15.3 0 18M12 3c-2.6 2.7-2.6 15.3 0 18" /></svg>
              <!-- support: headset -->
              <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13v-1a8 8 0 0 1 16 0v1" /><path d="M4 14a2 2 0 0 1 2-2h1v6H6a2 2 0 0 1-2-2v-2zM20 14a2 2 0 0 0-2-2h-1v6h1a2 2 0 0 0 2-2v-2z" /><path d="M20 16v1a4 4 0 0 1-4 4h-3" /></svg>
            </div>
            <h3 class="why-card__title">{{ t(`home.why.items.${item}.title`) }}</h3>
            <p class="why-card__desc">{{ t(`home.why.items.${item}.desc`) }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ================= CASES ================= -->
    <section v-if="home.cases.length" class="section section--soft">
      <div class="container">
        <div class="section-head" v-reveal>
          <span class="eyebrow">{{ t('home.cases.eyebrow') }}</span>
          <h2>{{ t('home.cases.title') }}</h2>
          <p>{{ t('home.cases.subtitle') }}</p>
        </div>
        <div class="case-grid">
          <router-link
            v-for="(cs, i) in home.cases"
            :key="cs.id"
            :to="`/cases/${cs.id}`"
            class="case-card"
            v-reveal="i * 80"
          >
            <div class="case-card__media">
              <img :src="cs.cover" :alt="cs.title" loading="lazy" @error="onImgError" />
              <span v-if="cs.extra && cs.extra.location" class="case-card__tag">
                {{ cs.extra.location }}
              </span>
            </div>
            <div class="case-card__body">
              <h3 class="case-card__title">{{ cs.title }}</h3>
              <p class="case-card__summary">{{ cs.summary }}</p>
              <dl v-if="cs.extra" class="case-card__meta">
                <div v-if="cs.extra.equipment">
                  <dt>{{ t('home.cases.equipment') }}</dt>
                  <dd>{{ cs.extra.equipment }}</dd>
                </div>
                <div v-if="cs.extra.project_type">
                  <dt>{{ t('home.cases.projectType') }}</dt>
                  <dd>{{ cs.extra.project_type }}</dd>
                </div>
              </dl>
            </div>
          </router-link>
        </div>
      </div>
    </section>

    <!-- ================= NEWS ================= -->
    <section v-if="home.news.length" class="section">
      <div class="container">
        <div class="section-head news-head" v-reveal>
          <div>
            <span class="eyebrow">{{ t('home.news.eyebrow') }}</span>
            <h2>{{ t('home.news.title') }}</h2>
          </div>
        </div>
        <div class="news-grid">
          <router-link
            v-for="(n, i) in home.news"
            :key="n.id"
            :to="`/news/${n.id}`"
            class="news-card"
            v-reveal="i * 80"
          >
            <div class="news-card__media">
              <img :src="n.cover" :alt="n.title" loading="lazy" @error="onImgError" />
            </div>
            <div class="news-card__body">
              <time v-if="n.published_at" class="news-card__date">
                {{ formatDate(n.published_at) }}
              </time>
              <h3 class="news-card__title">{{ n.title }}</h3>
              <p class="news-card__summary">{{ n.summary }}</p>
            </div>
          </router-link>
        </div>
        <div class="news-more">
          <router-link to="/news" class="btn btn--outline">
            {{ t('actions.viewAll') }}
          </router-link>
        </div>
      </div>
    </section>

    <!-- ================= CTA ================= -->
    <section class="cta">
      <div class="container cta__inner">
        <div class="cta__text">
          <h2 class="cta__title">{{ t('home.cta.title') }}</h2>
          <p class="cta__subtitle">{{ t('home.cta.subtitle') }}</p>
        </div>
        <router-link to="/contact" class="btn btn--primary cta__btn">
          {{ t('home.cta.button') }}
        </router-link>
      </div>
    </section>

    <!-- ================= ERROR (data unavailable) ================= -->
    <div v-if="error" class="home__error">
      <div class="container">
        <p>{{ t('common.loadFailed') }}</p>
        <button class="btn btn--outline" @click="loadHome">{{ t('common.retry') }}</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* ================= HERO ================= */
.hero {
  position: relative;
  height: clamp(480px, 72vh, 720px);
  background: var(--c-bg-dark);
  overflow: hidden;
}
.hero__viewport,
.hero__track {
  position: absolute;
  inset: 0;
}
.hero__slide {
  position: absolute;
  inset: 0;
}
.hero__img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.hero__img.is-broken {
  background: linear-gradient(135deg, #1d2127, #2b3038);
}
.hero__overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    100deg,
    rgba(15, 18, 22, 0.82) 0%,
    rgba(15, 18, 22, 0.55) 42%,
    rgba(15, 18, 22, 0.18) 100%
  );
}
[dir='rtl'] .hero__overlay {
  background: linear-gradient(
    260deg,
    rgba(15, 18, 22, 0.82) 0%,
    rgba(15, 18, 22, 0.55) 42%,
    rgba(15, 18, 22, 0.18) 100%
  );
}
.hero__content {
  position: relative;
  height: 100%;
  display: flex;
  align-items: center;
}
.hero__text {
  max-width: 660px;
  color: #fff;
}
.hero__subtitle {
  font-size: clamp(14px, 1.6vw, 18px);
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--c-primary-l);
  margin-bottom: 18px;
}
.hero__title {
  color: #fff;
  font-size: clamp(30px, 5vw, 56px);
  line-height: 1.12;
  font-weight: 800;
  margin-bottom: 32px;
  text-shadow: 0 2px 24px rgba(0, 0, 0, 0.3);
}
.hero__actions {
  display: flex;
  gap: 14px;
  flex-wrap: wrap;
}

/* hero animation */
.hero-slide-enter-active,
.hero-slide-leave-active {
  transition: opacity 0.8s var(--ease);
}
.hero-slide-enter-from,
.hero-slide-leave-to {
  opacity: 0;
}
.hero__slide .hero__text > * {
  animation: heroUp 0.7s var(--ease) both;
}
.hero__slide .hero__subtitle { animation-delay: 0.1s; }
.hero__slide .hero__title { animation-delay: 0.2s; }
.hero__slide .hero__actions { animation-delay: 0.34s; }
@keyframes heroUp {
  from { opacity: 0; transform: translateY(22px); }
  to { opacity: 1; transform: translateY(0); }
}

/* hero controls */
.hero__arrow {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  z-index: 5;
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.12);
  color: #fff;
  backdrop-filter: blur(4px);
  transition: background var(--t-fast), transform var(--t-fast);
}
.hero__arrow:hover {
  background: var(--c-primary);
}
.hero__arrow--prev { inset-inline-start: 24px; }
.hero__arrow--next { inset-inline-end: 24px; }
[dir='rtl'] .hero__arrow svg { transform: scaleX(-1); }

.hero__dots {
  position: absolute;
  bottom: 26px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 5;
  display: flex;
  gap: 10px;
}
.hero__dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.4);
  transition: all var(--t-fast);
}
.hero__dot.is-active {
  width: 30px;
  border-radius: 6px;
  background: var(--c-primary);
}

/* hero skeleton */
.hero__skeleton {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
}
.sk {
  background: rgba(255, 255, 255, 0.08);
  border-radius: 8px;
  animation: pulse 1.4s ease-in-out infinite;
}
.sk--sub { width: 220px; height: 18px; margin-bottom: 22px; }
.sk--title { width: 540px; max-width: 80%; height: 46px; margin-bottom: 16px; }
.sk--short { width: 380px; }
@keyframes pulse {
  0%, 100% { opacity: 0.5; }
  50% { opacity: 1; }
}

/* ================= STATS ================= */
.stats {
  background: var(--c-ink);
  color: #fff;
  position: relative;
  margin-top: -1px;
}
.stats__grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  padding: 56px 0;
}
.stats__item {
  text-align: center;
  padding: 8px 16px;
  position: relative;
}
.stats__item:not(:last-child)::after {
  content: '';
  position: absolute;
  inset-inline-end: 0;
  top: 50%;
  transform: translateY(-50%);
  height: 56px;
  width: 1px;
  background: rgba(255, 255, 255, 0.12);
}
.stats__num {
  font-size: clamp(34px, 4.4vw, 54px);
  font-weight: 800;
  line-height: 1;
  color: #fff;
  letter-spacing: -0.02em;
}
.stats__num :deep(.stat-counter) {
  background: linear-gradient(120deg, #fff, var(--c-primary-l));
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}
.stats__label {
  margin-top: 12px;
  font-size: 15px;
  color: rgba(255, 255, 255, 0.62);
  letter-spacing: 0.02em;
}

/* ================= CATEGORIES ================= */
.cat-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 26px;
}
.cat-card {
  display: flex;
  flex-direction: column;
  background: #fff;
  border: 1px solid var(--c-line);
  border-radius: var(--radius);
  overflow: hidden;
  transition: transform var(--t), box-shadow var(--t), border-color var(--t);
}
.cat-card:hover {
  transform: translateY(-8px);
  box-shadow: var(--shadow-l);
  border-color: transparent;
}
.cat-card__media {
  aspect-ratio: 4 / 3;
  overflow: hidden;
  background: var(--c-bg-soft);
}
.cat-card__media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s var(--ease);
}
.cat-card:hover .cat-card__media img {
  transform: scale(1.07);
}
.cat-card__body {
  padding: 22px 22px 24px;
  display: flex;
  flex-direction: column;
  flex: 1;
}
.cat-card__title {
  font-size: 18px;
  margin-bottom: 9px;
  transition: color var(--t-fast);
}
.cat-card:hover .cat-card__title {
  color: var(--c-primary);
}
.cat-card__summary {
  font-size: 14px;
  color: var(--c-text-2);
  line-height: 1.6;
  margin-bottom: 18px;
  flex: 1;
}

/* ================= FEATURED PRODUCTS ================= */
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
  transition: transform var(--t), box-shadow var(--t), border-color var(--t);
}
.prod-card:hover {
  transform: translateY(-8px);
  box-shadow: var(--shadow-l);
  border-color: transparent;
}
.prod-card__media {
  position: relative;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  background: var(--c-bg-soft);
}
.prod-card__media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s var(--ease);
}
.prod-card:hover .prod-card__media img {
  transform: scale(1.07);
}
.prod-card__model {
  position: absolute;
  top: 12px;
  inset-inline-start: 12px;
  padding: 4px 11px;
  border-radius: 999px;
  background: var(--c-primary);
  color: #fff;
  font-size: 12.5px;
  font-weight: 700;
  letter-spacing: 0.02em;
  box-shadow: 0 4px 12px rgba(255, 106, 0, 0.3);
}
.prod-card__body {
  padding: 20px 20px 22px;
  display: flex;
  flex-direction: column;
  flex: 1;
}
.prod-card__title {
  font-size: 17px;
  margin-bottom: 8px;
  transition: color var(--t-fast);
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.prod-card:hover .prod-card__title {
  color: var(--c-primary);
}
.prod-card__summary {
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
.prod-more {
  text-align: center;
  margin-top: 44px;
}

/* ================= WHY ================= */
.why-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 26px;
}
.why-card {
  background: #fff;
  border: 1px solid var(--c-line);
  border-radius: var(--radius);
  padding: 34px 28px;
  transition: transform var(--t), box-shadow var(--t);
}
.why-card:hover {
  transform: translateY(-6px);
  box-shadow: var(--shadow);
}
.why-card__icon {
  width: 58px;
  height: 58px;
  border-radius: 14px;
  display: grid;
  place-items: center;
  background: var(--c-primary-soft);
  color: var(--c-primary);
  margin-bottom: 22px;
  transition: background var(--t), color var(--t);
}
.why-card__icon svg {
  width: 28px;
  height: 28px;
}
.why-card:hover .why-card__icon {
  background: var(--c-primary);
  color: #fff;
}
.why-card__title {
  font-size: 18px;
  margin-bottom: 12px;
}
.why-card__desc {
  font-size: 14px;
  color: var(--c-text-2);
  line-height: 1.7;
}

/* ================= CASES ================= */
.case-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 28px;
}
.case-card {
  display: flex;
  flex-direction: column;
  background: #fff;
  border-radius: var(--radius);
  overflow: hidden;
  box-shadow: var(--shadow-s);
  transition: transform var(--t), box-shadow var(--t);
}
.case-card:hover {
  transform: translateY(-8px);
  box-shadow: var(--shadow-l);
}
.case-card__media {
  position: relative;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  background: var(--c-bg-soft);
}
.case-card__media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s var(--ease);
}
.case-card:hover .case-card__media img {
  transform: scale(1.06);
}
.case-card__tag {
  position: absolute;
  top: 14px;
  inset-inline-start: 14px;
  padding: 5px 12px;
  border-radius: 999px;
  background: rgba(15, 18, 22, 0.72);
  color: #fff;
  font-size: 12.5px;
  font-weight: 600;
  backdrop-filter: blur(4px);
}
.case-card__body {
  padding: 22px 24px 24px;
}
.case-card__title {
  font-size: 19px;
  margin-bottom: 10px;
}
.case-card__summary {
  font-size: 14px;
  color: var(--c-text-2);
  line-height: 1.65;
  margin-bottom: 18px;
}
.case-card__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 18px;
  border-top: 1px solid var(--c-line-2);
  padding-top: 16px;
}
.case-card__meta dt {
  font-size: 12px;
  color: var(--c-text-2);
  margin-bottom: 3px;
}
.case-card__meta dd {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--c-ink-2);
}

/* ================= NEWS ================= */
.news-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 28px;
}
.news-card {
  display: flex;
  flex-direction: column;
  background: #fff;
  border-radius: var(--radius);
  overflow: hidden;
  border: 1px solid var(--c-line);
  transition: transform var(--t), box-shadow var(--t), border-color var(--t);
}
.news-card:hover {
  transform: translateY(-6px);
  box-shadow: var(--shadow);
  border-color: transparent;
}
.news-card__media {
  aspect-ratio: 16 / 9;
  overflow: hidden;
  background: var(--c-bg-soft);
}
.news-card__media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s var(--ease);
}
.news-card:hover .news-card__media img {
  transform: scale(1.05);
}
.news-card__body {
  padding: 22px 24px 26px;
}
.news-card__date {
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: var(--c-primary);
  margin-bottom: 10px;
}
.news-card__title {
  font-size: 17px;
  line-height: 1.4;
  margin-bottom: 10px;
  transition: color var(--t-fast);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.news-card:hover .news-card__title {
  color: var(--c-primary);
}
.news-card__summary {
  font-size: 14px;
  color: var(--c-text-2);
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.news-more {
  text-align: center;
  margin-top: 44px;
}

/* ================= CTA ================= */
.cta {
  background:
    radial-gradient(120% 140% at 100% 0%, rgba(255, 106, 0, 0.16), transparent 55%),
    var(--c-bg-dark);
}
.cta__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 32px;
  padding: 64px 24px;
  flex-wrap: wrap;
}
.cta__title {
  color: #fff;
  font-size: clamp(24px, 3vw, 34px);
  margin-bottom: 10px;
}
.cta__subtitle {
  color: rgba(255, 255, 255, 0.66);
  font-size: 16px;
  max-width: 620px;
}
.cta__btn {
  flex-shrink: 0;
  padding: 15px 32px;
  font-size: 16px;
}

/* ================= ERROR ================= */
.home__error {
  text-align: center;
  padding: 60px 0;
}
.home__error p {
  margin-bottom: 18px;
  color: var(--c-text-2);
}

/* ================= RESPONSIVE ================= */
@media (max-width: 1024px) {
  .cat-grid,
  .prod-grid,
  .why-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .case-grid,
  .news-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
@media (max-width: 768px) {
  .stats__grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 36px 0;
    padding: 44px 0;
  }
  .stats__item:nth-child(2)::after {
    display: none;
  }
  .case-grid,
  .news-grid {
    grid-template-columns: 1fr;
  }
  .hero__arrow {
    width: 40px;
    height: 40px;
  }
  .hero__arrow--prev { inset-inline-start: 12px; }
  .hero__arrow--next { inset-inline-end: 12px; }
  .cta__inner {
    flex-direction: column;
    align-items: flex-start;
    text-align: start;
  }
}
@media (max-width: 560px) {
  .cat-grid,
  .prod-grid,
  .why-grid {
    grid-template-columns: 1fr;
  }
  .stats__item::after {
    display: none !important;
  }
  .cta__btn {
    width: 100%;
  }
}
</style>
