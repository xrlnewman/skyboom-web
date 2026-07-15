<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import request from '@/utils/request'
import { useSettings } from '@/composables/useSettings'

const { locale } = useI18n()
const { settings, fetchSettings } = useSettings()

/* ---- page-local i18n (static labels only) ---- */
const L = {
  zh: {
    home: '首页',
    contact: '联系我们',
    bannerTitle: '联系我们',
    bannerSub: '无论是产品咨询、报价还是售后支持，我们的团队随时为您服务',
    infoTitle: '联系方式',
    company: '公司名称',
    address: '公司地址',
    phone: '联系电话',
    email: '电子邮箱',
    whatsapp: 'WhatsApp',
    follow: '关注我们',
    mapPlaceholder: '地图位置',
    formTitle: '在线留言',
    formSub: '填写以下表单，我们将在 1 个工作日内与您联系。',
    name: '您的姓名',
    namePh: '请输入您的姓名',
    emailPh: '请输入您的邮箱',
    phonePh: '请输入您的电话',
    companyField: '公司名称',
    companyPh: '请输入您的公司名称（选填）',
    message: '留言内容',
    messagePh: '请描述您的需求或问题…',
    optional: '选填',
    submit: '提交留言',
    submitting: '提交中…',
    success: '提交成功！我们将尽快与您联系。',
    failed: '提交失败，请稍后重试。',
    errRequired: '此项为必填',
    errEmail: '请输入有效的邮箱地址',
    errPhone: '请输入有效的电话号码',
  },
  en: {
    home: 'Home',
    contact: 'Contact',
    bannerTitle: 'Contact Us',
    bannerSub: 'Whether it is product inquiry, a quote or after-sales support, our team is ready to help',
    infoTitle: 'Get in Touch',
    company: 'Company',
    address: 'Address',
    phone: 'Phone',
    email: 'Email',
    whatsapp: 'WhatsApp',
    follow: 'Follow Us',
    mapPlaceholder: 'Map Location',
    formTitle: 'Send a Message',
    formSub: 'Fill in the form below and we will get back to you within one business day.',
    name: 'Your Name',
    namePh: 'Enter your name',
    emailPh: 'Enter your email',
    phonePh: 'Enter your phone number',
    companyField: 'Company',
    companyPh: 'Enter your company name (optional)',
    message: 'Message',
    messagePh: 'Describe your needs or questions…',
    optional: 'optional',
    submit: 'Send Message',
    submitting: 'Sending…',
    success: 'Submitted successfully! We will contact you shortly.',
    failed: 'Submission failed, please try again later.',
    errRequired: 'This field is required',
    errEmail: 'Please enter a valid email address',
    errPhone: 'Please enter a valid phone number',
  },
  ru: {
    home: 'Главная',
    contact: 'Контакты',
    bannerTitle: 'Свяжитесь с нами',
    bannerSub: 'Запрос продукции, расчёт стоимости или поддержка — наша команда готова помочь',
    infoTitle: 'Контактная информация',
    company: 'Компания',
    address: 'Адрес',
    phone: 'Телефон',
    email: 'Эл. почта',
    whatsapp: 'WhatsApp',
    follow: 'Мы в соцсетях',
    mapPlaceholder: 'Карта',
    formTitle: 'Отправить сообщение',
    formSub: 'Заполните форму, и мы ответим в течение одного рабочего дня.',
    name: 'Ваше имя',
    namePh: 'Введите ваше имя',
    emailPh: 'Введите ваш email',
    phonePh: 'Введите ваш телефон',
    companyField: 'Компания',
    companyPh: 'Введите название компании (необязательно)',
    message: 'Сообщение',
    messagePh: 'Опишите ваш запрос или вопрос…',
    optional: 'необязательно',
    submit: 'Отправить',
    submitting: 'Отправка…',
    success: 'Успешно отправлено! Мы скоро свяжемся с вами.',
    failed: 'Не удалось отправить, повторите позже.',
    errRequired: 'Обязательное поле',
    errEmail: 'Введите корректный email',
    errPhone: 'Введите корректный номер телефона',
  },
  ar: {
    home: 'الرئيسية',
    contact: 'اتصل بنا',
    bannerTitle: 'اتصل بنا',
    bannerSub: 'سواء كان استفسارًا عن المنتج أو عرض سعر أو دعمًا، فريقنا جاهز لمساعدتك',
    infoTitle: 'معلومات الاتصال',
    company: 'الشركة',
    address: 'العنوان',
    phone: 'الهاتف',
    email: 'البريد الإلكتروني',
    whatsapp: 'واتساب',
    follow: 'تابعنا',
    mapPlaceholder: 'الموقع على الخريطة',
    formTitle: 'أرسل رسالة',
    formSub: 'املأ النموذج وسنرد عليك خلال يوم عمل واحد.',
    name: 'اسمك',
    namePh: 'أدخل اسمك',
    emailPh: 'أدخل بريدك الإلكتروني',
    phonePh: 'أدخل رقم هاتفك',
    companyField: 'الشركة',
    companyPh: 'أدخل اسم شركتك (اختياري)',
    message: 'الرسالة',
    messagePh: 'صف احتياجاتك أو أسئلتك…',
    optional: 'اختياري',
    submit: 'إرسال الرسالة',
    submitting: 'جارٍ الإرسال…',
    success: 'تم الإرسال بنجاح! سنتواصل معك قريبًا.',
    failed: 'فشل الإرسال، يرجى المحاولة لاحقًا.',
    errRequired: 'هذا الحقل مطلوب',
    errEmail: 'يرجى إدخال بريد إلكتروني صالح',
    errPhone: 'يرجى إدخال رقم هاتف صالح',
  },
}
const tl = computed(() => L[locale.value] || L.en)

/* ---- contact info rows from settings ---- */
const infoRows = computed(() =>
  [
    { key: 'company', icon: 'building', value: settings.company_name, href: null },
    { key: 'address', icon: 'pin', value: settings.address, href: null },
    {
      key: 'phone',
      icon: 'phone',
      value: settings.phone,
      href: settings.phone ? `tel:${settings.phone}` : null,
    },
    {
      key: 'email',
      icon: 'mail',
      value: settings.email,
      href: settings.email ? `mailto:${settings.email}` : null,
    },
    {
      key: 'whatsapp',
      icon: 'chat',
      value: settings.whatsapp,
      href: settings.whatsapp
        ? (/^https?:/i.test(settings.whatsapp)
            ? settings.whatsapp
            : 'https://wa.me/' + String(settings.whatsapp).replace(/[^\d]/g, ''))
        : null,
    },
  ].filter((r) => r.value),
)

const socials = computed(() =>
  [
    { key: 'facebook', url: settings.facebook },
    { key: 'linkedin', url: settings.linkedin },
    { key: 'instagram', url: settings.instagram },
    { key: 'tiktok', url: settings.tiktok },
    { key: 'youtube', url: settings.youtube },
  ].filter((s) => s.url),
)

/* ---- form state ---- */
const form = reactive({ name: '', email: '', phone: '', company: '', message: '' })
const errors = reactive({ name: '', email: '', phone: '', message: '' })
const submitting = ref(false)
const banner = reactive({ show: false, ok: false, text: '' })

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const phoneRe = /^[+\d][\d\s\-()]{5,}$/

function validate() {
  errors.name = form.name.trim() ? '' : tl.value.errRequired
  if (!form.email.trim()) errors.email = tl.value.errRequired
  else if (!emailRe.test(form.email.trim())) errors.email = tl.value.errEmail
  else errors.email = ''
  // phone optional, but if filled it must look valid
  if (form.phone.trim() && !phoneRe.test(form.phone.trim())) errors.phone = tl.value.errPhone
  else errors.phone = ''
  errors.message = form.message.trim() ? '' : tl.value.errRequired
  return !errors.name && !errors.email && !errors.phone && !errors.message
}

function clearError(field) {
  if (errors[field]) errors[field] = ''
}

async function onSubmit() {
  banner.show = false
  if (!validate()) return
  submitting.value = true
  try {
    await request.post('/inquiries', {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      company: form.company.trim(),
      message: form.message.trim(),
    })
    banner.ok = true
    banner.text = tl.value.success
    banner.show = true
    form.name = ''
    form.email = ''
    form.phone = ''
    form.company = ''
    form.message = ''
  } catch (e) {
    console.error('[contact] submit failed:', e)
    banner.ok = false
    banner.text = e?.message || tl.value.failed
    banner.show = true
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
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
          <span class="crumb__cur">{{ tl.contact }}</span>
        </nav>
        <h1 class="page-banner__title" v-reveal>{{ tl.bannerTitle }}</h1>
        <p class="page-banner__sub" v-reveal="100">{{ tl.bannerSub }}</p>
      </div>
    </section>

    <!-- ===== Content ===== -->
    <section class="section">
      <div class="container">
        <div class="contact">
          <!-- left: info -->
          <aside class="contact__info" v-reveal>
            <h2 class="contact__h">{{ tl.infoTitle }}</h2>
            <ul class="info-list">
              <li v-for="row in infoRows" :key="row.key" class="info-item">
                <span class="info-item__icon">
                  <svg v-if="row.icon === 'building'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M19 21V11a1 1 0 0 0-1-1h-3" /><path d="M9 7h2M9 11h2M9 15h2" /></svg>
                  <svg v-else-if="row.icon === 'pin'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
                  <svg v-else-if="row.icon === 'phone'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3-8.6A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" /></svg>
                  <svg v-else-if="row.icon === 'mail'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-10 6L2 7" /></svg>
                  <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9.6 9.6 0 0 1-3.4-.6L3 21l1.3-4.5A8.4 8.4 0 1 1 21 11.5z" /></svg>
                </span>
                <div class="info-item__body">
                  <span class="info-item__label">{{ tl[row.key] }}</span>
                  <a
                    v-if="row.href"
                    :href="row.href"
                    class="info-item__value"
                    :target="row.icon === 'chat' ? '_blank' : null"
                    rel="noopener noreferrer"
                  >{{ row.value }}</a>
                  <span v-else class="info-item__value">{{ row.value }}</span>
                </div>
              </li>
            </ul>

            <!-- socials -->
            <div v-if="socials.length" class="info-socials">
              <span class="info-socials__label">{{ tl.follow }}</span>
              <div class="info-socials__row">
                <a
                  v-for="s in socials"
                  :key="s.key"
                  :href="s.url"
                  class="info-social"
                  target="_blank"
                  rel="noopener noreferrer"
                  :aria-label="s.key"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" /></svg>
                  <span>{{ s.key }}</span>
                </a>
              </div>
            </div>

            <!-- map placeholder -->
            <div class="map">
              <div class="map__overlay">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
                <span>{{ settings.address || tl.mapPlaceholder }}</span>
              </div>
            </div>
          </aside>

          <!-- right: form -->
          <div class="contact__form-wrap" v-reveal="120">
            <h2 class="contact__h">{{ tl.formTitle }}</h2>
            <p class="contact__sub">{{ tl.formSub }}</p>

            <transition name="fade">
              <div
                v-if="banner.show"
                class="alert"
                :class="banner.ok ? 'alert--ok' : 'alert--err'"
                role="status"
              >
                <svg v-if="banner.ok" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
                <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" /></svg>
                <span>{{ banner.text }}</span>
              </div>
            </transition>

            <form class="form" novalidate @submit.prevent="onSubmit">
              <div class="form__row form__row--2">
                <div class="field">
                  <label class="field__label" for="f-name">
                    {{ tl.name }} <em class="req">*</em>
                  </label>
                  <input
                    id="f-name"
                    v-model="form.name"
                    type="text"
                    class="field__input"
                    :class="{ 'is-error': errors.name }"
                    :placeholder="tl.namePh"
                    maxlength="80"
                    @input="clearError('name')"
                  />
                  <span v-if="errors.name" class="field__err">{{ errors.name }}</span>
                </div>
                <div class="field">
                  <label class="field__label" for="f-email">
                    {{ tl.email }} <em class="req">*</em>
                  </label>
                  <input
                    id="f-email"
                    v-model="form.email"
                    type="email"
                    class="field__input"
                    :class="{ 'is-error': errors.email }"
                    :placeholder="tl.emailPh"
                    @input="clearError('email')"
                  />
                  <span v-if="errors.email" class="field__err">{{ errors.email }}</span>
                </div>
              </div>

              <div class="form__row form__row--2">
                <div class="field">
                  <label class="field__label" for="f-phone">
                    {{ tl.phone }} <span class="opt">({{ tl.optional }})</span>
                  </label>
                  <input
                    id="f-phone"
                    v-model="form.phone"
                    type="tel"
                    class="field__input"
                    :class="{ 'is-error': errors.phone }"
                    :placeholder="tl.phonePh"
                    @input="clearError('phone')"
                  />
                  <span v-if="errors.phone" class="field__err">{{ errors.phone }}</span>
                </div>
                <div class="field">
                  <label class="field__label" for="f-company">
                    {{ tl.companyField }} <span class="opt">({{ tl.optional }})</span>
                  </label>
                  <input
                    id="f-company"
                    v-model="form.company"
                    type="text"
                    class="field__input"
                    :placeholder="tl.companyPh"
                  />
                </div>
              </div>

              <div class="field">
                <label class="field__label" for="f-message">
                  {{ tl.message }} <em class="req">*</em>
                </label>
                <textarea
                  id="f-message"
                  v-model="form.message"
                  class="field__input field__textarea"
                  :class="{ 'is-error': errors.message }"
                  rows="5"
                  maxlength="2000"
                  :placeholder="tl.messagePh"
                  @input="clearError('message')"
                ></textarea>
                <span v-if="errors.message" class="field__err">{{ errors.message }}</span>
              </div>

              <button type="submit" class="btn btn--primary form__submit" :disabled="submitting">
                <span v-if="submitting" class="spinner"></span>
                {{ submitting ? tl.submitting : tl.submit }}
              </button>
            </form>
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

/* ===== Layout ===== */
.contact {
  display: grid;
  grid-template-columns: 0.85fr 1.15fr;
  gap: 48px;
  align-items: start;
}
.contact__h {
  font-size: clamp(22px, 2.6vw, 28px);
  margin-bottom: 10px;
}
.contact__sub {
  color: var(--c-text-2);
  font-size: 15px;
  margin-bottom: 26px;
}

/* ===== Info list ===== */
.contact__info .contact__h {
  margin-bottom: 26px;
}
.info-list {
  display: flex;
  flex-direction: column;
  gap: 22px;
}
.info-item {
  display: flex;
  gap: 16px;
  align-items: flex-start;
}
.info-item__icon {
  flex-shrink: 0;
  width: 46px;
  height: 46px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  background: var(--c-primary-soft);
  color: var(--c-primary);
}
.info-item__icon svg { width: 22px; height: 22px; }
.info-item__body {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding-top: 2px;
  min-width: 0;
}
.info-item__label {
  font-size: 13px;
  color: var(--c-text-2);
}
.info-item__value {
  font-size: 15.5px;
  font-weight: 600;
  color: var(--c-ink);
  word-break: break-word;
}
a.info-item__value:hover {
  color: var(--c-primary);
}

/* ===== Socials ===== */
.info-socials {
  margin-top: 32px;
}
.info-socials__label {
  display: block;
  font-size: 13px;
  color: var(--c-text-2);
  margin-bottom: 12px;
}
.info-socials__row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.info-social {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 13px;
  border-radius: var(--radius-s);
  border: 1px solid var(--c-line);
  color: var(--c-text);
  font-size: 13px;
  text-transform: capitalize;
  transition: all var(--t-fast);
}
.info-social:hover {
  background: var(--c-primary);
  border-color: var(--c-primary);
  color: #fff;
  transform: translateY(-2px);
}

/* ===== Map placeholder ===== */
.map {
  margin-top: 32px;
  position: relative;
  aspect-ratio: 16 / 10;
  border-radius: var(--radius);
  overflow: hidden;
  background: linear-gradient(135deg, #eef1f5 0%, #f6f7f9 100%);
  border: 1px solid var(--c-line);
}
.map::before {
  content: '';
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(20, 24, 31, 0.04) 1px, transparent 1px),
    linear-gradient(90deg, rgba(20, 24, 31, 0.04) 1px, transparent 1px);
  background-size: 32px 32px;
}
.map__overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  color: var(--c-text-2);
  text-align: center;
  padding: 20px;
}
.map__overlay svg {
  width: 38px;
  height: 38px;
  color: var(--c-primary);
}
.map__overlay span {
  font-size: 14px;
  font-weight: 600;
  color: var(--c-ink-2);
  max-width: 80%;
}

/* ===== Form ===== */
.contact__form-wrap {
  background: #fff;
  border: 1px solid var(--c-line);
  border-radius: var(--radius-l);
  padding: clamp(26px, 3.5vw, 40px);
  box-shadow: var(--shadow);
}
.form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.form__row--2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}
.field {
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.field__label {
  font-size: 14px;
  font-weight: 600;
  color: var(--c-ink-2);
}
.field__label .req {
  color: var(--c-primary);
  font-style: normal;
}
.field__label .opt {
  font-weight: 400;
  color: var(--c-text-2);
  font-size: 12.5px;
}
.field__input {
  width: 100%;
  padding: 12px 14px;
  border: 1.5px solid var(--c-line);
  border-radius: var(--radius-s);
  background: #fff;
  color: var(--c-ink);
  font-size: 15px;
  line-height: 1.5;
  transition: border-color var(--t-fast), box-shadow var(--t-fast);
}
.field__input::placeholder {
  color: #aab1ba;
}
.field__input:focus {
  outline: none;
  border-color: var(--c-primary);
  box-shadow: 0 0 0 3px var(--c-primary-soft);
}
.field__input.is-error {
  border-color: #e5484d;
}
.field__input.is-error:focus {
  box-shadow: 0 0 0 3px rgba(229, 72, 77, 0.12);
}
.field__textarea {
  resize: vertical;
  min-height: 120px;
}
.field__err {
  font-size: 12.5px;
  color: #e5484d;
}

.form__submit {
  align-self: flex-start;
  margin-top: 6px;
  padding: 14px 34px;
  font-size: 15.5px;
}
.form__submit:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}
.spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.4);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}

/* ===== Alert ===== */
.alert {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 13px 16px;
  border-radius: var(--radius-s);
  font-size: 14.5px;
  font-weight: 500;
  margin-bottom: 22px;
}
.alert svg { flex-shrink: 0; }
.alert--ok {
  background: rgba(34, 168, 94, 0.1);
  color: #1c8a4d;
  border: 1px solid rgba(34, 168, 94, 0.25);
}
.alert--err {
  background: rgba(229, 72, 77, 0.08);
  color: #c93a3f;
  border: 1px solid rgba(229, 72, 77, 0.22);
}

/* ===== Responsive ===== */
@media (max-width: 900px) {
  .contact {
    grid-template-columns: 1fr;
    gap: 40px;
  }
}
@media (max-width: 560px) {
  .form__row--2 {
    grid-template-columns: 1fr;
  }
  .form__submit {
    width: 100%;
  }
}
</style>
