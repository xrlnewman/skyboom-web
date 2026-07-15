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
    service: '服务支持',
    bannerTitle: '服务支持',
    bannerSub: '从选型咨询到上门维护，提供覆盖设备全生命周期的一站式专业服务',
    loadFailed: '加载失败，请稍后重试',
    retry: '重新加载',
    whatTitle: '我们提供的服务',
    whatSub: '全方位保障您的设备高效、稳定、安全运行',
    ctaTitle: '需要专业的服务支持？',
    ctaSub: '联系我们的工程师团队，获取一对一选型建议与定制方案。',
    ctaBtn: '立即联系',
    items: [
      { t: '选型咨询', d: '根据作业高度、场景与预算，提供专业的设备选型建议，匹配最合适的解决方案。' },
      { t: '操作培训', d: '提供规范的设备操作与安全培训，帮助操作人员快速上手、安全作业。' },
      { t: '备件供应', d: '充足的原厂备件库存与快速物流，最大限度减少设备停机时间。' },
      { t: '上门维护', d: '专业服务工程师提供现场检修与保养，保障设备长期稳定运行。' },
      { t: '软件更新', d: '持续的控制系统软件升级，让设备性能与安全性不断优化。' },
      { t: '质保服务', d: '完善的质保政策与售后响应机制，让您的每一次采购都安心无忧。' },
    ],
  },
  en: {
    home: 'Home',
    service: 'Service',
    bannerTitle: 'Service & Support',
    bannerSub: 'From selection consulting to on-site maintenance — one-stop professional service across the full equipment lifecycle',
    loadFailed: 'Failed to load, please try again later',
    retry: 'Reload',
    whatTitle: 'What We Offer',
    whatSub: 'Comprehensive support to keep your equipment efficient, stable and safe',
    ctaTitle: 'Need Professional Support?',
    ctaSub: 'Talk to our engineering team for one-on-one selection advice and a tailored plan.',
    ctaBtn: 'Contact Us',
    items: [
      { t: 'Selection Consulting', d: 'Professional equipment recommendations based on working height, scenario and budget to match the right solution.' },
      { t: 'Operation Training', d: 'Standardized operation and safety training to help operators get started quickly and work safely.' },
      { t: 'Spare Parts Supply', d: 'Ample genuine spare-parts inventory and fast logistics to minimize equipment downtime.' },
      { t: 'On-site Maintenance', d: 'Professional service engineers provide on-site inspection and upkeep for long-term reliable operation.' },
      { t: 'Software Updates', d: 'Continuous control-system software upgrades to keep performance and safety improving.' },
      { t: 'Warranty Service', d: 'Comprehensive warranty policy and after-sales response so every purchase is worry-free.' },
    ],
  },
  ru: {
    home: 'Главная',
    service: 'Сервис',
    bannerTitle: 'Сервис и поддержка',
    bannerSub: 'От консультаций по подбору до выездного обслуживания — комплексный сервис на весь жизненный цикл оборудования',
    loadFailed: 'Не удалось загрузить, повторите позже',
    retry: 'Обновить',
    whatTitle: 'Что мы предлагаем',
    whatSub: 'Комплексная поддержка для эффективной и безопасной работы оборудования',
    ctaTitle: 'Нужна профессиональная поддержка?',
    ctaSub: 'Свяжитесь с нашей командой инженеров для подбора и индивидуального решения.',
    ctaBtn: 'Связаться',
    items: [
      { t: 'Консультации по подбору', d: 'Рекомендации по оборудованию с учётом высоты, задач и бюджета.' },
      { t: 'Обучение операторов', d: 'Стандартное обучение работе и технике безопасности для быстрого старта.' },
      { t: 'Поставка запчастей', d: 'Большой склад оригинальных запчастей и быстрая логистика, минимум простоев.' },
      { t: 'Выездное обслуживание', d: 'Инженеры выполняют осмотр и обслуживание на месте для надёжной работы.' },
      { t: 'Обновления ПО', d: 'Постоянные обновления ПО систем управления для роста производительности.' },
      { t: 'Гарантийный сервис', d: 'Полная гарантия и отзывчивая поддержка — покупка без забот.' },
    ],
  },
  ar: {
    home: 'الرئيسية',
    service: 'الخدمات',
    bannerTitle: 'الخدمة والدعم',
    bannerSub: 'من استشارات الاختيار إلى الصيانة الميدانية — خدمة احترافية شاملة طوال دورة حياة المعدات',
    loadFailed: 'فشل التحميل، يرجى المحاولة لاحقًا',
    retry: 'إعادة التحميل',
    whatTitle: 'ما نقدمه',
    whatSub: 'دعم شامل لإبقاء معداتك فعّالة ومستقرة وآمنة',
    ctaTitle: 'هل تحتاج إلى دعم احترافي؟',
    ctaSub: 'تواصل مع فريق المهندسين للحصول على استشارة وخطة مخصصة.',
    ctaBtn: 'تواصل معنا',
    items: [
      { t: 'استشارات الاختيار', d: 'توصيات احترافية بحسب ارتفاع العمل والسيناريو والميزانية.' },
      { t: 'تدريب التشغيل', d: 'تدريب معياري على التشغيل والسلامة لبدء سريع وآمن.' },
      { t: 'توريد قطع الغيار', d: 'مخزون وفير من القطع الأصلية ولوجستيات سريعة لتقليل التوقف.' },
      { t: 'الصيانة الميدانية', d: 'مهندسون يقدمون الفحص والصيانة في الموقع لتشغيل موثوق.' },
      { t: 'تحديثات البرامج', d: 'ترقيات مستمرة لبرامج التحكم لتحسين الأداء والسلامة.' },
      { t: 'خدمة الضمان', d: 'سياسة ضمان شاملة واستجابة بعد البيع لراحة بالك.' },
    ],
  },
}
const tl = computed(() => L[locale.value] || L.en)

const icons = ['consult', 'training', 'parts', 'maintenance', 'software', 'warranty']

const items = computed(() =>
  tl.value.items.map((it, i) => ({ ...it, icon: icons[i] || 'consult' })),
)

/* ---- page content ---- */
const loading = ref(true)
const error = ref(false)
const pageData = ref(null)

async function load() {
  loading.value = true
  error.value = false
  try {
    const data = await request.get('/pages/service')
    pageData.value = data || null
  } catch (e) {
    console.error('[service] load failed:', e)
    error.value = true
  } finally {
    loading.value = false
  }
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
          <span class="crumb__cur">{{ tl.service }}</span>
        </nav>
        <h1 class="page-banner__title" v-reveal>{{ tl.bannerTitle }}</h1>
        <p class="page-banner__sub" v-reveal="100">{{ tl.bannerSub }}</p>
      </div>
    </section>

    <!-- ===== Intro content (from /api/pages/service) ===== -->
    <section class="section section--intro">
      <div class="container">
        <div v-if="loading" class="intro-sk">
          <div class="sk-box sk-box--line sk-box--short"></div>
          <div class="sk-box sk-box--line"></div>
          <div class="sk-box sk-box--line sk-box--mid"></div>
        </div>
        <div v-else-if="error" class="state">
          <p>{{ tl.loadFailed }}</p>
          <button class="btn btn--outline" @click="load">{{ tl.retry }}</button>
        </div>
        <div v-else-if="pageData" class="intro" v-reveal>
          <h2 v-if="pageData.title" class="intro__title">{{ pageData.title }}</h2>
          <div class="rich" v-html="pageData.content"></div>
        </div>
      </div>
    </section>

    <!-- ===== Service items ===== -->
    <section class="section section--soft">
      <div class="container">
        <div class="section-head" v-reveal>
          <span class="eyebrow">{{ tl.service }}</span>
          <h2>{{ tl.whatTitle }}</h2>
          <p>{{ tl.whatSub }}</p>
        </div>
        <div class="srv-grid">
          <div v-for="(it, i) in items" :key="i" class="srv-card" v-reveal="i * 80">
            <div class="srv-card__icon">
              <!-- consult: chat -->
              <svg v-if="it.icon === 'consult'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9.6 9.6 0 0 1-3.4-.6L3 21l1.3-4.5A8.4 8.4 0 1 1 21 11.5z" /><path d="M8.5 12h.01M12 12h.01M15.5 12h.01" /></svg>
              <!-- training: book/cap -->
              <svg v-else-if="it.icon === 'training'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M22 9L12 4 2 9l10 5 10-5z" /><path d="M6 11v5c0 1 2.5 2.5 6 2.5s6-1.5 6-2.5v-5" /></svg>
              <!-- parts: box -->
              <svg v-else-if="it.icon === 'parts'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" /><path d="M3.3 7L12 12l8.7-5M12 22V12" /></svg>
              <!-- maintenance: wrench -->
              <svg v-else-if="it.icon === 'maintenance'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L3 17.8 6.2 21l6.3-6.3a4 4 0 0 0 5.2-5.4l-2.8 2.8-2.2-2.2 2.8-2.6z" /></svg>
              <!-- software: refresh/code -->
              <svg v-else-if="it.icon === 'software'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7L21 8" /><path d="M21 3v5h-5" /></svg>
              <!-- warranty: badge/check -->
              <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l8 3v6c0 5-3.5 8.5-8 11-4.5-2.5-8-6-8-11V5l8-3z" /><path d="M9 12l2 2 4-4" /></svg>
            </div>
            <h3 class="srv-card__title">{{ it.t }}</h3>
            <p class="srv-card__desc">{{ it.d }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ===== CTA ===== -->
    <section class="cta">
      <div class="container cta__inner" v-reveal>
        <div class="cta__text">
          <h2 class="cta__title">{{ tl.ctaTitle }}</h2>
          <p class="cta__subtitle">{{ tl.ctaSub }}</p>
        </div>
        <router-link to="/contact" class="btn btn--primary cta__btn">
          {{ tl.ctaBtn }}
        </router-link>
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
.section--intro {
  padding-bottom: clamp(40px, 6vw, 60px);
}
.intro {
  max-width: 820px;
  margin: 0 auto;
  text-align: center;
}
.intro__title {
  font-size: clamp(24px, 3vw, 34px);
  margin-bottom: 22px;
}
.rich {
  font-size: 17px;
  line-height: 1.85;
  color: var(--c-text);
}
.rich :deep(p) { margin: 0 0 1.1em; }
.rich :deep(h2),
.rich :deep(h3) { color: var(--c-ink); margin: 1.4em 0 0.6em; }
.rich :deep(ul),
.rich :deep(ol) {
  margin: 0 0 1.1em;
  padding-inline-start: 1.4em;
  text-align: start;
}
.rich :deep(ul) { list-style: disc; }
.rich :deep(ol) { list-style: decimal; }
.rich :deep(img) { max-width: 100%; height: auto; border-radius: var(--radius); margin: 1.2em 0; }
.rich :deep(a) { color: var(--c-primary); text-decoration: underline; }
.rich :deep(strong) { color: var(--c-ink); }

/* ===== Service grid ===== */
.srv-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 26px;
}
.srv-card {
  background: #fff;
  border: 1px solid var(--c-line);
  border-radius: var(--radius);
  padding: 36px 30px;
  transition: transform var(--t), box-shadow var(--t), border-color var(--t);
}
.srv-card:hover {
  transform: translateY(-8px);
  box-shadow: var(--shadow-l);
  border-color: transparent;
}
.srv-card__icon {
  width: 62px;
  height: 62px;
  border-radius: 16px;
  display: grid;
  place-items: center;
  background: var(--c-primary-soft);
  color: var(--c-primary);
  margin-bottom: 24px;
  transition: background var(--t), color var(--t), transform var(--t);
}
.srv-card__icon svg { width: 30px; height: 30px; }
.srv-card:hover .srv-card__icon {
  background: var(--c-primary);
  color: #fff;
}
.srv-card__title {
  font-size: 19px;
  margin-bottom: 12px;
}
.srv-card__desc {
  font-size: 14.5px;
  color: var(--c-text-2);
  line-height: 1.7;
}

/* ===== CTA ===== */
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

/* ===== State / skeleton ===== */
.state { text-align: center; padding: 40px 0; }
.state p { margin-bottom: 18px; color: var(--c-text-2); }
.intro-sk { max-width: 820px; margin: 0 auto; text-align: center; }
.sk-box {
  background: var(--c-bg-soft);
  border-radius: 6px;
  animation: pulse 1.4s ease-in-out infinite;
}
.sk-box--line { height: 15px; margin: 0 auto 14px; }
.sk-box--short { width: 40%; height: 26px; margin-bottom: 22px; }
.sk-box--mid { width: 70%; }
@keyframes pulse {
  0%, 100% { opacity: 0.6; }
  50% { opacity: 1; }
}

/* ===== Responsive ===== */
@media (max-width: 980px) {
  .srv-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
@media (max-width: 768px) {
  .cta__inner {
    flex-direction: column;
    align-items: flex-start;
    text-align: start;
  }
}
@media (max-width: 560px) {
  .srv-grid {
    grid-template-columns: 1fr;
  }
  .cta__btn {
    width: 100%;
  }
}
</style>
