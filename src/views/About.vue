<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import request from '@/utils/request'
import { getLocale } from '@/i18n'
import { useSettings } from '@/composables/useSettings'
import StatCounter from '@/components/StatCounter.vue'

const { locale } = useI18n()
const { settings, fetchSettings } = useSettings()

/* ---- page-local i18n (static labels only) ---- */
const L = {
  zh: {
    home: '首页',
    about: '关于我们',
    bannerTitle: '关于我们',
    bannerSub: '深耕高空作业平台研发制造，为全球客户提供安全、高效、可靠的产品与解决方案',
    loadFailed: '加载失败，请稍后重试',
    retry: '重新加载',
    strengthTitle: '以实力赢得信赖',
    strengthSub: '持续创新，从研发到全球交付，每一步都精益求精',
    stats: { year: '成立年份', patents: '技术专利', countries: '服务国家', models: '产品型号' },
    highlights: '核心优势',
    h1t: '自主研发',
    h1d: '专业研发团队与多项核心专利，驱动产品持续创新迭代。',
    h2t: '严苛品质',
    h2d: '通过 CE、ISO 等多项认证，每一台设备出厂前均经过严格测试。',
    h3t: '全球服务',
    h3d: '产品远销 30 多个国家和地区，配套本地化销售与服务体系。',
    h4t: '一站式支持',
    h4d: '从选型、安装到培训、维护，提供全流程一站式服务。',
  },
  en: {
    home: 'Home',
    about: 'About Us',
    bannerTitle: 'About Us',
    bannerSub: 'Focused on R&D and manufacturing of aerial work platforms, delivering safe, efficient and reliable products and solutions worldwide',
    loadFailed: 'Failed to load, please try again later',
    retry: 'Reload',
    strengthTitle: 'Strength You Can Trust',
    strengthSub: 'Continuous innovation, from R&D to global delivery — excellence at every step',
    stats: { year: 'Founded', patents: 'Patents', countries: 'Countries', models: 'Models' },
    highlights: 'Core Strengths',
    h1t: 'In-House R&D',
    h1d: 'A dedicated R&D team and multiple core patents drive continuous product innovation.',
    h2t: 'Strict Quality',
    h2d: 'Certified to CE, ISO and more. Every unit is rigorously tested before leaving the factory.',
    h3t: 'Global Service',
    h3d: 'Exported to 30+ countries and regions, backed by a localized sales and service network.',
    h4t: 'End-to-End Support',
    h4d: 'One-stop service from selection and installation to training and maintenance.',
  },
  ru: {
    home: 'Главная',
    about: 'О компании',
    bannerTitle: 'О компании',
    bannerSub: 'Разработка и производство подъёмников, безопасные и надёжные решения для клиентов по всему миру',
    loadFailed: 'Не удалось загрузить, повторите позже',
    retry: 'Обновить',
    strengthTitle: 'Сила, которой доверяют',
    strengthSub: 'Постоянные инновации — от разработки до поставок по всему миру',
    stats: { year: 'Основана', patents: 'Патенты', countries: 'Страны', models: 'Модели' },
    highlights: 'Ключевые преимущества',
    h1t: 'Собственная разработка',
    h1d: 'Команда R&D и ключевые патенты обеспечивают постоянные инновации.',
    h2t: 'Строгое качество',
    h2d: 'Сертификаты CE, ISO и др. Каждая единица проходит строгие испытания.',
    h3t: 'Глобальный сервис',
    h3d: 'Экспорт в 30+ стран, локализованная сеть продаж и обслуживания.',
    h4t: 'Полная поддержка',
    h4d: 'Сервис «под ключ»: подбор, установка, обучение и обслуживание.',
  },
  ar: {
    home: 'الرئيسية',
    about: 'من نحن',
    bannerTitle: 'من نحن',
    bannerSub: 'متخصصون في تطوير وتصنيع منصات العمل الجوي، نقدم حلولاً آمنة وموثوقة للعملاء حول العالم',
    loadFailed: 'فشل التحميل، يرجى المحاولة لاحقًا',
    retry: 'إعادة التحميل',
    strengthTitle: 'قوة تستحق الثقة',
    strengthSub: 'ابتكار مستمر، من التطوير إلى التسليم العالمي',
    stats: { year: 'سنة التأسيس', patents: 'براءات', countries: 'دول', models: 'موديلات' },
    highlights: 'المزايا الأساسية',
    h1t: 'تطوير ذاتي',
    h1d: 'فريق تطوير متخصص وبراءات اختراع أساسية تدفع الابتكار المستمر.',
    h2t: 'جودة صارمة',
    h2d: 'معتمدة من CE وISO وغيرها. تُختبر كل وحدة بدقة قبل المغادرة.',
    h3t: 'خدمة عالمية',
    h3d: 'تصدير إلى أكثر من 30 دولة، بشبكة مبيعات وخدمة محلية.',
    h4t: 'دعم متكامل',
    h4d: 'خدمة شاملة من الاختيار والتركيب إلى التدريب والصيانة.',
  },
}
const tl = computed(() => L[locale.value] || L.en)

/* ---- page content ---- */
const loading = ref(true)
const error = ref(false)
const pageData = ref(null)

async function load() {
  loading.value = true
  error.value = false
  try {
    const data = await request.get('/pages/about')
    pageData.value = data || null
  } catch (e) {
    console.error('[about] load failed:', e)
    error.value = true
  } finally {
    loading.value = false
  }
}

/* stats wall from settings.stat_* */
const statRows = computed(() => {
  const s = settings
  return [
    { key: 'year', value: s.stat_year },
    { key: 'patents', value: s.stat_patents },
    { key: 'countries', value: s.stat_countries },
    { key: 'models', value: s.stat_models },
  ].filter((r) => r.value != null && r.value !== '')
})

const highlights = computed(() => [
  { icon: 'rnd', t: tl.value.h1t, d: tl.value.h1d },
  { icon: 'quality', t: tl.value.h2t, d: tl.value.h2d },
  { icon: 'global', t: tl.value.h3t, d: tl.value.h3d },
  { icon: 'support', t: tl.value.h4t, d: tl.value.h4d },
])

watch(
  () => getLocale(),
  () => {
    load()
    fetchSettings(true)
  },
)

onMounted(() => {
  load()
  fetchSettings()
})
</script>

<template>
  <div class="page">
    <!-- ===== Banner ===== -->
    <section class="page-banner">
      <div class="container page-banner__inner">
        <nav class="crumb">
          <router-link to="/">{{ tl.home }}</router-link>
          <span class="crumb__sep">/</span>
          <span class="crumb__cur">{{ tl.about }}</span>
        </nav>
        <h1 class="page-banner__title" v-reveal>{{ tl.bannerTitle }}</h1>
        <p class="page-banner__sub" v-reveal="100">{{ tl.bannerSub }}</p>
      </div>
    </section>

    <!-- ===== Intro (content + image) ===== -->
    <section class="section">
      <div class="container">
        <div v-if="loading" class="intro">
          <div class="intro__text">
            <div class="sk-box sk-box--line sk-box--short"></div>
            <div class="sk-box sk-box--line"></div>
            <div class="sk-box sk-box--line"></div>
            <div class="sk-box sk-box--line sk-box--mid"></div>
          </div>
          <div class="sk-box sk-box--img"></div>
        </div>

        <div v-else-if="error" class="state">
          <p>{{ tl.loadFailed }}</p>
          <button class="btn btn--outline" @click="load">{{ tl.retry }}</button>
        </div>

        <div v-else class="intro">
          <div class="intro__text" v-reveal>
            <span class="eyebrow">{{ tl.about }}</span>
            <h2 v-if="pageData && pageData.title" class="intro__title">{{ pageData.title }}</h2>
            <div class="rich" v-html="pageData ? pageData.content : ''"></div>
          </div>
          <figure class="intro__media" v-reveal="120">
            <img
              src="https://picsum.photos/seed/skyabout/720/560"
              alt=""
              loading="lazy"
            />
            <span class="intro__badge">SKYBOOM</span>
          </figure>
        </div>
      </div>
    </section>

    <!-- ===== Stats wall ===== -->
    <section v-if="statRows.length" class="stats">
      <div class="container">
        <div class="stats__grid">
          <div
            v-for="(row, i) in statRows"
            :key="row.key"
            class="stats__item"
            v-reveal="i * 80"
          >
            <div class="stats__num"><StatCounter :value="row.value" /></div>
            <div class="stats__label">{{ tl.stats[row.key] }}</div>
          </div>
        </div>
      </div>
    </section>

    <!-- ===== Highlights ===== -->
    <section class="section section--soft">
      <div class="container">
        <div class="section-head" v-reveal>
          <span class="eyebrow">{{ tl.highlights }}</span>
          <h2>{{ tl.strengthTitle }}</h2>
          <p>{{ tl.strengthSub }}</p>
        </div>
        <div class="hl-grid">
          <div v-for="(h, i) in highlights" :key="i" class="hl-card" v-reveal="i * 80">
            <div class="hl-card__icon">
              <svg v-if="h.icon === 'quality'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l8 3v6c0 5-3.5 8.5-8 11-4.5-2.5-8-6-8-11V5l8-3z" /><path d="M9 12l2 2 4-4" /></svg>
              <svg v-else-if="h.icon === 'rnd'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4" /><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.2 1 2V17h6v-.3c0-.8.4-1.5 1-2A7 7 0 0 0 12 2z" /></svg>
              <svg v-else-if="h.icon === 'global'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.6 2.7 2.6 15.3 0 18M12 3c-2.6 2.7-2.6 15.3 0 18" /></svg>
              <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13v-1a8 8 0 0 1 16 0v1" /><path d="M4 14a2 2 0 0 1 2-2h1v6H6a2 2 0 0 1-2-2v-2zM20 14a2 2 0 0 0-2-2h-1v6h1a2 2 0 0 0 2-2v-2z" /><path d="M20 16v1a4 4 0 0 1-4 4h-3" /></svg>
            </div>
            <h3 class="hl-card__title">{{ h.t }}</h3>
            <p class="hl-card__desc">{{ h.d }}</p>
          </div>
        </div>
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
.page-banner__title {
  color: #fff;
  font-size: clamp(28px, 4.4vw, 46px);
  margin-bottom: 14px;
}
.page-banner__sub {
  color: rgba(255, 255, 255, 0.66);
  font-size: clamp(15px, 1.8vw, 18px);
  max-width: 660px;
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
.crumb a { color: rgba(255, 255, 255, 0.7); }
.crumb a:hover { color: var(--c-primary-l); }
.crumb__sep { color: rgba(255, 255, 255, 0.3); }
.crumb__cur { color: var(--c-primary-l); font-weight: 600; }

/* ===== Intro ===== */
.intro {
  display: grid;
  grid-template-columns: 1.1fr 1fr;
  gap: 56px;
  align-items: center;
}
.intro__text .eyebrow {
  display: inline-block;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--c-primary);
  margin-bottom: 14px;
}
.intro__title {
  font-size: clamp(24px, 3vw, 34px);
  margin-bottom: 22px;
  line-height: 1.25;
}
.intro__media {
  position: relative;
  margin: 0;
  border-radius: var(--radius-l);
  overflow: hidden;
  box-shadow: var(--shadow-l);
}
.intro__media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.intro__badge {
  position: absolute;
  bottom: 18px;
  inset-inline-start: 18px;
  padding: 8px 16px;
  border-radius: var(--radius-s);
  background: var(--c-primary);
  color: #fff;
  font-weight: 800;
  font-size: 13px;
  letter-spacing: 0.14em;
  box-shadow: 0 8px 20px rgba(255, 106, 0, 0.34);
}

/* ===== Rich text ===== */
.rich {
  font-size: 16px;
  line-height: 1.85;
  color: var(--c-text);
}
.rich :deep(p) { margin: 0 0 1.1em; }
.rich :deep(h2),
.rich :deep(h3) { color: var(--c-ink); margin: 1.4em 0 0.6em; }
.rich :deep(ul),
.rich :deep(ol) { margin: 0 0 1.1em; padding-inline-start: 1.4em; }
.rich :deep(ul) { list-style: disc; }
.rich :deep(ol) { list-style: decimal; }
.rich :deep(li) { margin-bottom: 0.45em; }
.rich :deep(img) { max-width: 100%; height: auto; border-radius: var(--radius); margin: 1.2em 0; }
.rich :deep(strong) { color: var(--c-ink); }
.rich :deep(a) { color: var(--c-primary); text-decoration: underline; }

/* ===== Stats wall ===== */
.stats {
  background: var(--c-ink);
  color: #fff;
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
  font-size: clamp(32px, 4.2vw, 50px);
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.02em;
  color: #fff;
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
}

/* ===== Highlights ===== */
.hl-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 26px;
}
.hl-card {
  background: #fff;
  border: 1px solid var(--c-line);
  border-radius: var(--radius);
  padding: 34px 28px;
  transition: transform var(--t), box-shadow var(--t);
}
.hl-card:hover {
  transform: translateY(-6px);
  box-shadow: var(--shadow);
}
.hl-card__icon {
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
.hl-card__icon svg { width: 28px; height: 28px; }
.hl-card:hover .hl-card__icon {
  background: var(--c-primary);
  color: #fff;
}
.hl-card__title { font-size: 18px; margin-bottom: 12px; }
.hl-card__desc { font-size: 14px; color: var(--c-text-2); line-height: 1.7; }

/* ===== State / skeleton ===== */
.state { text-align: center; padding: 50px 0; }
.state p { margin-bottom: 18px; color: var(--c-text-2); }
.sk-box {
  background: var(--c-bg-soft);
  border-radius: 6px;
  animation: pulse 1.4s ease-in-out infinite;
}
.sk-box--line { height: 15px; margin-bottom: 14px; }
.sk-box--short { width: 35%; height: 26px; margin-bottom: 22px; }
.sk-box--mid { width: 75%; }
.sk-box--img { aspect-ratio: 9 / 7; border-radius: var(--radius-l); }
@keyframes pulse {
  0%, 100% { opacity: 0.6; }
  50% { opacity: 1; }
}

/* ===== Responsive ===== */
@media (max-width: 900px) {
  .intro {
    grid-template-columns: 1fr;
    gap: 36px;
  }
  .intro__media {
    order: -1;
  }
  .hl-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
@media (max-width: 768px) {
  .stats__grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 36px 0;
    padding: 44px 0;
  }
  .stats__item:nth-child(2)::after { display: none; }
}
@media (max-width: 560px) {
  .hl-grid {
    grid-template-columns: 1fr;
  }
  .stats__item::after { display: none !important; }
}
</style>
