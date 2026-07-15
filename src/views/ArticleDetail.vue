<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import request from '@/utils/request'
import { getLocale } from '@/i18n'

const route = useRoute()
const { locale } = useI18n()

/* ---- page-local i18n (static labels only) ---- */
const L = {
  zh: {
    home: '首页',
    news: '新闻动态',
    cases: '工程案例',
    views: '阅读',
    prev: '上一篇',
    next: '下一篇',
    backNews: '返回新闻列表',
    backCases: '返回案例列表',
    projectInfo: '项目信息',
    projectType: '项目类型',
    location: '项目地点',
    equipment: '应用设备',
    loadFailed: '加载失败，请稍后重试',
    retry: '重新加载',
    notFound: '内容不存在或已下架',
  },
  en: {
    home: 'Home',
    news: 'News',
    cases: 'Cases',
    views: 'Views',
    prev: 'Previous',
    next: 'Next',
    backNews: 'Back to News',
    backCases: 'Back to Cases',
    projectInfo: 'Project Information',
    projectType: 'Project Type',
    location: 'Location',
    equipment: 'Equipment',
    loadFailed: 'Failed to load, please try again later',
    retry: 'Reload',
    notFound: 'This content does not exist or has been removed',
  },
  ru: {
    home: 'Главная',
    news: 'Новости',
    cases: 'Проекты',
    views: 'Просмотры',
    prev: 'Предыдущая',
    next: 'Следующая',
    backNews: 'К списку новостей',
    backCases: 'К списку проектов',
    projectInfo: 'Информация о проекте',
    projectType: 'Тип проекта',
    location: 'Местоположение',
    equipment: 'Оборудование',
    loadFailed: 'Не удалось загрузить, повторите позже',
    retry: 'Обновить',
    notFound: 'Этот материал не существует или был удалён',
  },
  ar: {
    home: 'الرئيسية',
    news: 'الأخبار',
    cases: 'المشاريع',
    views: 'مشاهدات',
    prev: 'السابق',
    next: 'التالي',
    backNews: 'العودة إلى الأخبار',
    backCases: 'العودة إلى المشاريع',
    projectInfo: 'معلومات المشروع',
    projectType: 'نوع المشروع',
    location: 'الموقع',
    equipment: 'المعدات',
    loadFailed: 'فشل التحميل، يرجى المحاولة لاحقًا',
    retry: 'إعادة التحميل',
    notFound: 'هذا المحتوى غير موجود أو تمت إزالته',
  },
}
const tl = computed(() => L[locale.value] || L.en)

/* news-detail vs case-detail (route name set by router) */
const isCase = computed(() => route.name === 'case-detail')
const listPath = computed(() => (isCase.value ? '/cases' : '/news'))
const detailBase = computed(() => (isCase.value ? '/cases' : '/news'))
const listLabel = computed(() => (isCase.value ? tl.value.cases : tl.value.news))
const backLabel = computed(() => (isCase.value ? tl.value.backCases : tl.value.backNews))

/* ---- state ---- */
const loading = ref(true)
const error = ref(false)
const notFound = ref(false)
const article = ref(null)

async function load() {
  loading.value = true
  error.value = false
  notFound.value = false
  try {
    const id = route.params.id
    const data = await request.get(`/articles/${id}`)
    if (!data || !data.id) {
      notFound.value = true
      article.value = null
    } else {
      article.value = data
      // nicer SEO title: use the actual entity name once loaded
      if (data.title) document.title = `${data.title} | 天舶重工 Skyboom`
    }
  } catch (e) {
    console.error('[article] load failed:', e)
    article.value = null
    // Treat "not found" as a friendly empty state, everything else as an error.
    // Backend envelope returns business code 10002 (NOT_FOUND) for a missing
    // article (HTTP 200); a hard HTTP 404 is also possible.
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

/* extra may be [] (none) or an object */
const extra = computed(() => {
  const e = article.value?.extra
  if (e && !Array.isArray(e) && typeof e === 'object') return e
  return null
})
const hasExtra = computed(() => {
  const e = extra.value
  return !!(e && (e.project_type || e.location || e.equipment))
})

function formatDate(d) {
  if (!d) return ''
  const date = new Date(d)
  if (Number.isNaN(date.getTime())) return d
  try {
    return new Intl.DateTimeFormat(getLocale() === 'zh' ? 'zh-CN' : getLocale(), {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date)
  } catch {
    return d
  }
}

function onImgError(e) {
  e.target.classList.add('is-broken')
}

/* re-load on id change (prev/next nav) AND on language change */
watch(
  () => route.params.id,
  () => {
    load()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  },
)
watch(
  () => getLocale(),
  () => load(),
)

onMounted(load)
</script>

<template>
  <div class="page">
    <!-- ===== Loading skeleton ===== -->
    <section v-if="loading" class="detail">
      <div class="container detail__head">
        <div class="sk-box sk-box--crumb"></div>
        <div class="sk-box sk-box--title"></div>
        <div class="sk-box sk-box--title sk-box--title-short"></div>
      </div>
      <div class="container">
        <div class="sk-box sk-box--cover"></div>
      </div>
    </section>

    <!-- ===== Error / not found ===== -->
    <section v-else-if="error || notFound || !article" class="detail">
      <div class="container detail__head">
        <nav class="crumb">
          <router-link to="/">{{ tl.home }}</router-link>
          <span class="crumb__sep">/</span>
          <router-link :to="listPath">{{ listLabel }}</router-link>
        </nav>
      </div>
      <div class="container state">
        <p>{{ error ? tl.loadFailed : tl.notFound }}</p>
        <div class="state__actions">
          <button v-if="error" class="btn btn--outline" @click="load">{{ tl.retry }}</button>
          <router-link :to="listPath" class="btn btn--primary">{{ backLabel }}</router-link>
        </div>
      </div>
    </section>

    <!-- ===== Article ===== -->
    <template v-else>
      <!-- head -->
      <section class="detail__head-wrap">
        <div class="container detail__head">
          <nav class="crumb">
            <router-link to="/">{{ tl.home }}</router-link>
            <span class="crumb__sep">/</span>
            <router-link :to="listPath">{{ listLabel }}</router-link>
            <span class="crumb__sep">/</span>
            <span class="crumb__cur">{{ article.title }}</span>
          </nav>
          <h1 class="detail__title" v-reveal>{{ article.title }}</h1>
          <div class="detail__meta" v-reveal="100">
            <time v-if="article.published_at" class="detail__date">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg>
              {{ formatDate(article.published_at) }}
            </time>
            <span v-if="article.views != null" class="detail__views">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
              {{ article.views }} {{ tl.views }}
            </span>
          </div>
        </div>
      </section>

      <!-- body -->
      <section class="detail__body-wrap">
        <div class="container detail__body">
          <!-- cover -->
          <figure v-if="article.cover" class="detail__cover" v-reveal>
            <img :src="article.cover" :alt="article.title" @error="onImgError" />
          </figure>

          <!-- video (optional) -->
          <div v-if="article.video_url" class="detail__video" v-reveal>
            <video :src="article.video_url" controls playsinline></video>
          </div>

          <!-- case extra info block -->
          <div v-if="isCase && hasExtra" class="info-block" v-reveal>
            <h2 class="info-block__title">{{ tl.projectInfo }}</h2>
            <dl class="info-block__grid">
              <div v-if="extra.project_type" class="info-block__item">
                <dt>{{ tl.projectType }}</dt>
                <dd>{{ extra.project_type }}</dd>
              </div>
              <div v-if="extra.location" class="info-block__item">
                <dt>{{ tl.location }}</dt>
                <dd>{{ extra.location }}</dd>
              </div>
              <div v-if="extra.equipment" class="info-block__item">
                <dt>{{ tl.equipment }}</dt>
                <dd>{{ extra.equipment }}</dd>
              </div>
            </dl>
          </div>

          <!-- rich content -->
          <div class="rich" v-reveal v-html="article.content"></div>

          <!-- prev / next -->
          <nav v-if="article.prev || article.next" class="navlinks" v-reveal>
            <router-link
              v-if="article.prev"
              :to="`${detailBase}/${article.prev.id}`"
              class="navlinks__item navlinks__item--prev"
            >
              <span class="navlinks__dir">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
                {{ tl.prev }}
              </span>
              <span class="navlinks__title">{{ article.prev.title }}</span>
            </router-link>
            <span v-else class="navlinks__item navlinks__item--empty"></span>

            <router-link
              v-if="article.next"
              :to="`${detailBase}/${article.next.id}`"
              class="navlinks__item navlinks__item--next"
            >
              <span class="navlinks__dir">
                {{ tl.next }}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6" /></svg>
              </span>
              <span class="navlinks__title">{{ article.next.title }}</span>
            </router-link>
            <span v-else class="navlinks__item navlinks__item--empty"></span>
          </nav>

          <!-- back to list -->
          <div class="detail__back" v-reveal>
            <router-link :to="listPath" class="btn btn--outline">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
              {{ backLabel }}
            </router-link>
          </div>
        </div>
      </section>
    </template>
  </div>
</template>

<style scoped>
/* ===== Head ===== */
.detail__head-wrap {
  background:
    radial-gradient(120% 160% at 100% 0%, rgba(255, 106, 0, 0.16), transparent 52%),
    var(--c-bg-dark);
  color: #fff;
  padding: clamp(48px, 8vw, 80px) 0 clamp(36px, 5vw, 56px);
}
.detail__head {
  max-width: 880px;
}
.detail__title {
  color: #fff;
  font-size: clamp(26px, 3.8vw, 42px);
  line-height: 1.22;
  margin-bottom: 22px;
}
.detail__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 22px;
  color: rgba(255, 255, 255, 0.6);
  font-size: 14px;
}
.detail__date,
.detail__views {
  display: inline-flex;
  align-items: center;
  gap: 7px;
}

/* ===== Breadcrumb (on dark) ===== */
.crumb {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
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
  max-width: 380px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* ===== Body ===== */
.detail__body-wrap {
  padding: clamp(40px, 6vw, 68px) 0 clamp(60px, 8vw, 96px);
  background: #fff;
}
.detail__body {
  max-width: 880px;
}
.detail__cover {
  margin: 0 0 36px;
  border-radius: var(--radius);
  overflow: hidden;
  box-shadow: var(--shadow);
}
.detail__cover img {
  width: 100%;
  height: auto;
  display: block;
}
.detail__cover img.is-broken {
  aspect-ratio: 16 / 9;
  background: linear-gradient(135deg, #e9edf2, #f6f7f9);
}
.detail__video {
  margin-bottom: 36px;
  border-radius: var(--radius);
  overflow: hidden;
  background: #000;
}
.detail__video video {
  width: 100%;
  display: block;
}

/* ===== Case info block ===== */
.info-block {
  background: var(--c-bg-soft);
  border: 1px solid var(--c-line);
  border-radius: var(--radius);
  padding: 26px 28px;
  margin-bottom: 36px;
}
.info-block__title {
  font-size: 18px;
  margin-bottom: 18px;
  position: relative;
  padding-inline-start: 14px;
}
.info-block__title::before {
  content: '';
  position: absolute;
  inset-inline-start: 0;
  top: 3px;
  bottom: 3px;
  width: 4px;
  border-radius: 3px;
  background: var(--c-primary);
}
.info-block__grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 22px;
  margin: 0;
}
.info-block__item dt {
  font-size: 13px;
  color: var(--c-text-2);
  margin-bottom: 6px;
}
.info-block__item dd {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: var(--c-ink);
}

/* ===== Rich text (v-html container) ===== */
.rich {
  font-size: 16.5px;
  line-height: 1.85;
  color: var(--c-text);
}
.rich :deep(h1),
.rich :deep(h2),
.rich :deep(h3),
.rich :deep(h4) {
  color: var(--c-ink);
  line-height: 1.3;
  margin: 1.6em 0 0.7em;
}
.rich :deep(h2) { font-size: 1.5em; }
.rich :deep(h3) { font-size: 1.25em; }
.rich :deep(p) {
  margin: 0 0 1.15em;
}
.rich :deep(a) {
  color: var(--c-primary);
  text-decoration: underline;
  text-underline-offset: 2px;
}
.rich :deep(a:hover) {
  color: var(--c-primary-d);
}
.rich :deep(img) {
  max-width: 100%;
  height: auto;
  border-radius: var(--radius);
  margin: 1.4em 0;
}
.rich :deep(ul),
.rich :deep(ol) {
  margin: 0 0 1.15em;
  padding-inline-start: 1.4em;
}
.rich :deep(ul) { list-style: disc; }
.rich :deep(ol) { list-style: decimal; }
.rich :deep(li) {
  margin-bottom: 0.5em;
}
.rich :deep(blockquote) {
  margin: 1.4em 0;
  padding: 12px 20px;
  border-inline-start: 4px solid var(--c-primary);
  background: var(--c-bg-soft);
  border-radius: 0 var(--radius-s) var(--radius-s) 0;
  color: var(--c-text-2);
}
.rich :deep(table) {
  width: 100%;
  border-collapse: collapse;
  margin: 1.4em 0;
  font-size: 15px;
}
.rich :deep(th),
.rich :deep(td) {
  border: 1px solid var(--c-line);
  padding: 10px 14px;
  text-align: start;
}
.rich :deep(th) {
  background: var(--c-bg-soft);
  font-weight: 600;
  color: var(--c-ink);
}
.rich :deep(strong) {
  color: var(--c-ink);
}

/* ===== Prev / Next ===== */
.navlinks {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
  margin-top: 52px;
  padding-top: 36px;
  border-top: 1px solid var(--c-line);
}
.navlinks__item {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 20px 22px;
  border: 1px solid var(--c-line);
  border-radius: var(--radius);
  transition: transform var(--t-fast), box-shadow var(--t-fast), border-color var(--t-fast);
}
a.navlinks__item:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow);
  border-color: transparent;
}
.navlinks__item--empty {
  border: none;
  pointer-events: none;
}
.navlinks__item--next {
  text-align: end;
  align-items: flex-end;
}
.navlinks__dir {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--c-primary);
}
.navlinks__title {
  font-size: 15.5px;
  font-weight: 600;
  color: var(--c-ink);
  line-height: 1.45;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
a.navlinks__item:hover .navlinks__title {
  color: var(--c-primary);
}
[dir='rtl'] .navlinks__item--prev .navlinks__dir svg,
[dir='rtl'] .navlinks__item--next .navlinks__dir svg {
  transform: scaleX(-1);
}

/* ===== Back ===== */
.detail__back {
  margin-top: 36px;
}
[dir='rtl'] .detail__back svg {
  transform: scaleX(-1);
}

/* ===== States ===== */
.state {
  text-align: center;
  padding: 70px 0;
}
.state p {
  margin-bottom: 24px;
  color: var(--c-text-2);
  font-size: 16px;
}
.state__actions {
  display: flex;
  gap: 12px;
  justify-content: center;
  flex-wrap: wrap;
}

/* ===== Skeletons ===== */
.detail {
  padding-top: clamp(48px, 8vw, 80px);
}
.sk-box {
  background: rgba(255, 255, 255, 0.08);
  border-radius: 8px;
  animation: pulse 1.4s ease-in-out infinite;
}
.sk-box--crumb { width: 220px; height: 16px; margin-bottom: 24px; }
.sk-box--title { width: 90%; max-width: 640px; height: 38px; margin-bottom: 16px; }
.sk-box--title-short { width: 55%; }
.sk-box--cover {
  width: 100%;
  max-width: 880px;
  aspect-ratio: 16 / 9;
  margin-top: 40px;
  background: var(--c-bg-soft);
}
@keyframes pulse {
  0%, 100% { opacity: 0.55; }
  50% { opacity: 1; }
}

/* ===== Responsive ===== */
@media (max-width: 640px) {
  .info-block__grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }
  .navlinks {
    grid-template-columns: 1fr;
  }
  .navlinks__item--empty {
    display: none;
  }
  .navlinks__item--next {
    text-align: start;
    align-items: flex-start;
  }
}
</style>
