<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import request from '@/utils/request'
import { getLocale } from '@/i18n'

const { locale } = useI18n()

/* ---- page-local i18n (static labels only) ---- */
const L = {
  zh: {
    home: '首页',
    news: '新闻动态',
    bannerTitle: '新闻动态',
    bannerSub: '了解 Skyboom 最新动态、行业洞察与产品发布',
    views: '阅读',
    empty: '暂无新闻',
    loadFailed: '加载失败，请稍后重试',
    retry: '重新加载',
    prev: '上一页',
    next: '下一页',
  },
  en: {
    home: 'Home',
    news: 'News',
    bannerTitle: 'News & Insights',
    bannerSub: 'Company updates, industry insights and product releases from Skyboom',
    views: 'Views',
    empty: 'No news available',
    loadFailed: 'Failed to load, please try again later',
    retry: 'Reload',
    prev: 'Prev',
    next: 'Next',
  },
  ru: {
    home: 'Главная',
    news: 'Новости',
    bannerTitle: 'Новости и аналитика',
    bannerSub: 'Новости компании, отраслевая аналитика и анонсы продукции Skyboom',
    views: 'Просмотры',
    empty: 'Новостей пока нет',
    loadFailed: 'Не удалось загрузить, повторите позже',
    retry: 'Обновить',
    prev: 'Назад',
    next: 'Вперёд',
  },
  ar: {
    home: 'الرئيسية',
    news: 'الأخبار',
    bannerTitle: 'الأخبار والرؤى',
    bannerSub: 'تحديثات الشركة ورؤى الصناعة وإصدارات المنتجات من Skyboom',
    views: 'مشاهدات',
    empty: 'لا توجد أخبار',
    loadFailed: 'فشل التحميل، يرجى المحاولة لاحقًا',
    retry: 'إعادة التحميل',
    prev: 'السابق',
    next: 'التالي',
  },
}
const tl = computed(() => L[locale.value] || L.en)

/* ---- state ---- */
const loading = ref(true)
const error = ref(false)
const list = ref([])
const total = ref(0)
const page = ref(1)
const perPage = 9
const lastPage = ref(1)

async function load() {
  loading.value = true
  error.value = false
  try {
    const data = await request.get('/articles', {
      params: { type: 'news', page: page.value, per_page: perPage },
    })
    list.value = data?.list || []
    total.value = data?.total || 0
    lastPage.value = data?.last_page || 1
  } catch (e) {
    console.error('[news] load failed:', e)
    error.value = true
    list.value = []
  } finally {
    loading.value = false
  }
}

function goPage(p) {
  if (p < 1 || p > lastPage.value || p === page.value) return
  page.value = p
  load()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const pages = computed(() => {
  const arr = []
  for (let i = 1; i <= lastPage.value; i++) arr.push(i)
  return arr
})

function formatDate(d) {
  if (!d) return ''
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

function onImgError(e) {
  e.target.classList.add('is-broken')
}

watch(
  () => getLocale(),
  () => load(),
)

onMounted(load)
</script>

<template>
  <div class="page">
    <!-- ===== Banner ===== -->
    <section class="page-banner">
      <div class="container page-banner__inner">
        <nav class="crumb">
          <router-link to="/">{{ tl.home }}</router-link>
          <span class="crumb__sep">/</span>
          <span class="crumb__cur">{{ tl.news }}</span>
        </nav>
        <h1 class="page-banner__title">{{ tl.bannerTitle }}</h1>
        <p class="page-banner__sub">{{ tl.bannerSub }}</p>
      </div>
    </section>

    <!-- ===== List ===== -->
    <section class="section">
      <div class="container">
        <!-- skeletons -->
        <div v-if="loading" class="news-grid">
          <div v-for="i in 6" :key="i" class="news-card news-card--sk">
            <div class="sk-box sk-box--media"></div>
            <div class="news-card__body">
              <div class="sk-box sk-box--line sk-box--short"></div>
              <div class="sk-box sk-box--line"></div>
              <div class="sk-box sk-box--line sk-box--mid"></div>
            </div>
          </div>
        </div>

        <!-- error -->
        <div v-else-if="error" class="state">
          <p>{{ tl.loadFailed }}</p>
          <button class="btn btn--outline" @click="load">{{ tl.retry }}</button>
        </div>

        <!-- empty -->
        <div v-else-if="!list.length" class="state">
          <p>{{ tl.empty }}</p>
        </div>

        <!-- cards -->
        <div v-else class="news-grid">
          <router-link
            v-for="(n, i) in list"
            :key="n.id"
            :to="`/news/${n.id}`"
            class="news-card"
            v-reveal="(i % 3) * 80"
          >
            <div class="news-card__media">
              <img :src="n.cover" :alt="n.title" loading="lazy" @error="onImgError" />
            </div>
            <div class="news-card__body">
              <div class="news-card__meta">
                <time v-if="n.published_at" class="news-card__date">
                  {{ formatDate(n.published_at) }}
                </time>
                <span v-if="n.views != null" class="news-card__views">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                  {{ n.views }}
                </span>
              </div>
              <h3 class="news-card__title">{{ n.title }}</h3>
              <p class="news-card__summary">{{ n.summary }}</p>
              <span class="link-more">
                {{ tl.news }}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </span>
            </div>
          </router-link>
        </div>

        <!-- pagination -->
        <nav v-if="!loading && !error && lastPage > 1" class="pager">
          <button class="pager__btn" :disabled="page <= 1" @click="goPage(page - 1)">
            {{ tl.prev }}
          </button>
          <button
            v-for="p in pages"
            :key="p"
            class="pager__num"
            :class="{ 'is-active': p === page }"
            @click="goPage(p)"
          >
            {{ p }}
          </button>
          <button class="pager__btn" :disabled="page >= lastPage" @click="goPage(page + 1)">
            {{ tl.next }}
          </button>
        </nav>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* ===== Page banner (shared look) ===== */
.page-banner {
  position: relative;
  background:
    radial-gradient(120% 140% at 100% 0%, rgba(255, 106, 0, 0.18), transparent 55%),
    var(--c-bg-dark);
  color: #fff;
  padding: clamp(56px, 9vw, 96px) 0 clamp(40px, 6vw, 64px);
}
.page-banner__inner {
  position: relative;
}
.page-banner__title {
  color: #fff;
  font-size: clamp(28px, 4.4vw, 46px);
  margin-bottom: 14px;
}
.page-banner__sub {
  color: rgba(255, 255, 255, 0.66);
  font-size: clamp(15px, 1.8vw, 18px);
  max-width: 640px;
}

/* ===== Breadcrumb ===== */
.crumb {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13.5px;
  margin-bottom: 22px;
  color: rgba(255, 255, 255, 0.55);
}
.crumb a {
  color: rgba(255, 255, 255, 0.7);
}
.crumb a:hover {
  color: var(--c-primary-l);
}
.crumb__sep {
  color: rgba(255, 255, 255, 0.3);
}
.crumb__cur {
  color: var(--c-primary-l);
  font-weight: 600;
}

/* ===== News grid (mirrors home) ===== */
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
.news-card__media img.is-broken {
  background: linear-gradient(135deg, #e9edf2, #f6f7f9);
}
.news-card:hover .news-card__media img {
  transform: scale(1.05);
}
.news-card__body {
  padding: 22px 24px 26px;
  display: flex;
  flex-direction: column;
  flex: 1;
}
.news-card__meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}
.news-card__date {
  font-size: 13px;
  font-weight: 600;
  color: var(--c-primary);
}
.news-card__views {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12.5px;
  color: var(--c-text-2);
}
.news-card__title {
  font-size: 17px;
  line-height: 1.4;
  margin-bottom: 10px;
  transition: color var(--t-fast);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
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
  margin-bottom: 18px;
  flex: 1;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* ===== Pagination ===== */
.pager {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: 52px;
}
.pager__btn,
.pager__num {
  min-width: 42px;
  height: 42px;
  padding: 0 14px;
  border-radius: var(--radius-s);
  border: 1.5px solid var(--c-line);
  background: #fff;
  color: var(--c-ink-2);
  font-size: 14.5px;
  font-weight: 600;
  transition: all var(--t-fast);
}
.pager__btn:hover:not(:disabled),
.pager__num:hover:not(.is-active) {
  border-color: var(--c-primary);
  color: var(--c-primary);
}
.pager__num.is-active {
  background: var(--c-primary);
  border-color: var(--c-primary);
  color: #fff;
  box-shadow: 0 6px 16px rgba(255, 106, 0, 0.28);
}
.pager__btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

/* ===== States ===== */
.state {
  text-align: center;
  padding: 60px 0;
}
.state p {
  margin-bottom: 18px;
  color: var(--c-text-2);
  font-size: 16px;
}

/* ===== Skeletons ===== */
.news-card--sk {
  pointer-events: none;
}
.sk-box {
  background: var(--c-bg-soft);
  border-radius: 6px;
  animation: pulse 1.4s ease-in-out infinite;
}
.sk-box--media {
  aspect-ratio: 16 / 9;
  border-radius: 0;
}
.sk-box--line {
  height: 14px;
  margin-bottom: 12px;
}
.sk-box--short {
  width: 40%;
}
.sk-box--mid {
  width: 70%;
}
@keyframes pulse {
  0%, 100% { opacity: 0.6; }
  50% { opacity: 1; }
}

/* ===== Responsive ===== */
@media (max-width: 1024px) {
  .news-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
@media (max-width: 640px) {
  .news-grid {
    grid-template-columns: 1fr;
  }
}
</style>
