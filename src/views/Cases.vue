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
    cases: '工程案例',
    bannerTitle: '工程案例',
    bannerSub: '我们的设备广泛应用于建筑、市政、能源等领域，助力全球项目落地',
    empty: '暂无案例',
    loadFailed: '加载失败，请稍后重试',
    retry: '重新加载',
    prev: '上一页',
    next: '下一页',
    projectType: '项目类型',
    equipment: '应用设备',
  },
  en: {
    home: 'Home',
    cases: 'Cases',
    bannerTitle: 'Project Cases',
    bannerSub: 'Our equipment powers construction, municipal and energy projects across the globe',
    empty: 'No cases available',
    loadFailed: 'Failed to load, please try again later',
    retry: 'Reload',
    prev: 'Prev',
    next: 'Next',
    projectType: 'Project Type',
    equipment: 'Equipment',
  },
  ru: {
    home: 'Главная',
    cases: 'Проекты',
    bannerTitle: 'Проекты и кейсы',
    bannerSub: 'Наше оборудование применяется в строительстве, ЖКХ и энергетике по всему миру',
    empty: 'Проектов пока нет',
    loadFailed: 'Не удалось загрузить, повторите позже',
    retry: 'Обновить',
    prev: 'Назад',
    next: 'Вперёд',
    projectType: 'Тип проекта',
    equipment: 'Оборудование',
  },
  ar: {
    home: 'الرئيسية',
    cases: 'المشاريع',
    bannerTitle: 'مشاريع وحالات',
    bannerSub: 'معداتنا تُستخدم في مشاريع البناء والبلدية والطاقة حول العالم',
    empty: 'لا توجد مشاريع',
    loadFailed: 'فشل التحميل، يرجى المحاولة لاحقًا',
    retry: 'إعادة التحميل',
    prev: 'السابق',
    next: 'التالي',
    projectType: 'نوع المشروع',
    equipment: 'المعدات',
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
      params: { type: 'case', page: page.value, per_page: perPage },
    })
    list.value = data?.list || []
    total.value = data?.total || 0
    lastPage.value = data?.last_page || 1
  } catch (e) {
    console.error('[cases] load failed:', e)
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

/* extra may be [] (no extra) or an object — normalise to object|null */
function extraOf(item) {
  const e = item?.extra
  if (e && !Array.isArray(e) && typeof e === 'object') return e
  return null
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
          <span class="crumb__cur">{{ tl.cases }}</span>
        </nav>
        <h1 class="page-banner__title">{{ tl.bannerTitle }}</h1>
        <p class="page-banner__sub">{{ tl.bannerSub }}</p>
      </div>
    </section>

    <!-- ===== List ===== -->
    <section class="section">
      <div class="container">
        <!-- skeletons -->
        <div v-if="loading" class="case-grid">
          <div v-for="i in 6" :key="i" class="case-card case-card--sk">
            <div class="sk-box sk-box--media"></div>
            <div class="case-card__body">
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
        <div v-else class="case-grid">
          <router-link
            v-for="(cs, i) in list"
            :key="cs.id"
            :to="`/cases/${cs.id}`"
            class="case-card"
            v-reveal="(i % 3) * 80"
          >
            <div class="case-card__media">
              <img :src="cs.cover" :alt="cs.title" loading="lazy" @error="onImgError" />
              <span v-if="extraOf(cs) && extraOf(cs).location" class="case-card__tag">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
                {{ extraOf(cs).location }}
              </span>
            </div>
            <div class="case-card__body">
              <h3 class="case-card__title">{{ cs.title }}</h3>
              <p class="case-card__summary">{{ cs.summary }}</p>
              <dl v-if="extraOf(cs)" class="case-card__meta">
                <div v-if="extraOf(cs).project_type">
                  <dt>{{ tl.projectType }}</dt>
                  <dd>{{ extraOf(cs).project_type }}</dd>
                </div>
                <div v-if="extraOf(cs).equipment">
                  <dt>{{ tl.equipment }}</dt>
                  <dd>{{ extraOf(cs).equipment }}</dd>
                </div>
              </dl>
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

/* ===== Case grid (mirrors home) ===== */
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
.case-card__media img.is-broken {
  background: linear-gradient(135deg, #e9edf2, #f6f7f9);
}
.case-card:hover .case-card__media img {
  transform: scale(1.06);
}
.case-card__tag {
  position: absolute;
  top: 14px;
  inset-inline-start: 14px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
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
  display: flex;
  flex-direction: column;
  flex: 1;
}
.case-card__title {
  font-size: 19px;
  margin-bottom: 10px;
  line-height: 1.35;
  transition: color var(--t-fast);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.case-card:hover .case-card__title {
  color: var(--c-primary);
}
.case-card__summary {
  font-size: 14px;
  color: var(--c-text-2);
  line-height: 1.65;
  margin-bottom: 18px;
  flex: 1;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.case-card__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 18px;
  border-top: 1px solid var(--c-line-2);
  padding-top: 16px;
  margin: 0;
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
.case-card--sk {
  pointer-events: none;
}
.sk-box {
  background: var(--c-bg-soft);
  border-radius: 6px;
  animation: pulse 1.4s ease-in-out infinite;
}
.sk-box--media {
  aspect-ratio: 16 / 10;
  border-radius: 0;
}
.sk-box--line {
  height: 14px;
  margin-bottom: 12px;
}
.sk-box--short {
  width: 60%;
}
.sk-box--mid {
  width: 80%;
}
@keyframes pulse {
  0%, 100% { opacity: 0.6; }
  50% { opacity: 1; }
}

/* ===== Responsive ===== */
@media (max-width: 1024px) {
  .case-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
@media (max-width: 640px) {
  .case-grid {
    grid-template-columns: 1fr;
  }
}
</style>
