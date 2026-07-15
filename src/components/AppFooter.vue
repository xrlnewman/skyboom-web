<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useSettings } from '@/composables/useSettings'

const { t } = useI18n()
const { settings } = useSettings()

const year = new Date().getFullYear()

const quickLinks = computed(() => [
  { to: '/about', key: 'nav.about' },
  { to: '/products', key: 'nav.products' },
  { to: '/cases', key: 'nav.cases' },
  { to: '/news', key: 'nav.news' },
  { to: '/service', key: 'nav.service' },
  { to: '/contact', key: 'nav.contact' },
])

// Only show socials that are configured.
const socials = computed(() =>
  [
    { key: 'facebook', url: settings.facebook },
    { key: 'linkedin', url: settings.linkedin },
    { key: 'instagram', url: settings.instagram },
    { key: 'tiktok', url: settings.tiktok },
    { key: 'youtube', url: settings.youtube },
    { key: 'whatsapp', url: settings.whatsapp },
  ].filter((s) => s.url),
)

// Brand glyphs (simple-icons paths, viewBox 0 0 24 24, fill=currentColor) — zero deps.
const BRAND_PATHS = {
  facebook:
    'M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z',
  linkedin:
    'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z',
  instagram:
    'M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z',
  tiktok:
    'M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z',
  youtube:
    'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z',
  whatsapp:
    'M.057 24l1.687-6.163a11.867 11.867 0 0 1-1.587-5.946C.16 5.335 5.495 0 12.05 0a11.821 11.821 0 0 1 8.413 3.488 11.824 11.824 0 0 1 3.48 8.414c-.003 6.557-5.338 11.892-11.893 11.892a11.9 11.9 0 0 1-5.688-1.448L.057 24zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z',
}

// whatsapp value may be a bare phone number -> build wa.me link.
function socialHref(s) {
  if (s.key === 'whatsapp' && !/^https?:/i.test(s.url)) {
    return 'https://wa.me/' + String(s.url).replace(/[^\d]/g, '')
  }
  return s.url
}

const copyright = computed(
  () => settings.copyright || `© ${year} ${settings.company_name || settings.site_name}`,
)
</script>

<template>
  <footer class="ftr">
    <div class="container ftr__main">
      <!-- About -->
      <div class="ftr__col ftr__about">
        <router-link to="/" class="ftr__logo">
          <span class="ftr__logo-mark">S</span>
          <span class="ftr__logo-text">{{ settings.site_name }}</span>
        </router-link>
        <p class="ftr__desc">{{ settings.slogan || t('footer.aboutText') }}</p>

        <div v-if="socials.length" class="ftr__socials">
          <a
            v-for="s in socials"
            :key="s.key"
            :href="socialHref(s)"
            class="ftr__social"
            target="_blank"
            rel="noopener noreferrer"
            :aria-label="s.key"
          >
            <!-- per-platform brand glyph (simple-icons), zero deps -->
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path :d="BRAND_PATHS[s.key]" />
            </svg>
            <span class="ftr__social-name">{{ s.key }}</span>
          </a>
        </div>
      </div>

      <!-- Quick links -->
      <div class="ftr__col">
        <h4 class="ftr__title">{{ t('footer.quickLinks') }}</h4>
        <ul class="ftr__links">
          <li v-for="l in quickLinks" :key="l.to">
            <router-link :to="l.to">{{ t(l.key) }}</router-link>
          </li>
        </ul>
      </div>

      <!-- Contact -->
      <div class="ftr__col ftr__contact">
        <h4 class="ftr__title">{{ t('footer.contact') }}</h4>
        <ul class="ftr__contact-list">
          <li v-if="settings.company_name" class="ftr__company">
            {{ settings.company_name }}
          </li>
          <li v-if="settings.address">
            <span class="ftr__c-label">{{ t('footer.address') }}</span>
            <span>{{ settings.address }}</span>
          </li>
          <li v-if="settings.phone">
            <span class="ftr__c-label">{{ t('footer.phone') }}</span>
            <a :href="`tel:${settings.phone}`">{{ settings.phone }}</a>
          </li>
          <li v-if="settings.email">
            <span class="ftr__c-label">{{ t('footer.email') }}</span>
            <a :href="`mailto:${settings.email}`">{{ settings.email }}</a>
          </li>
        </ul>
      </div>
    </div>

    <!-- Bottom bar -->
    <div class="ftr__bottom">
      <div class="container ftr__bottom-inner">
        <span>{{ copyright }}</span>
        <a
          v-if="settings.icp"
          class="ftr__icp"
          href="https://beian.miit.gov.cn/"
          target="_blank"
          rel="noopener noreferrer"
        >
          {{ settings.icp }}
        </a>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.ftr {
  background: var(--c-bg-dark);
  color: rgba(255, 255, 255, 0.72);
}
.ftr__main {
  display: grid;
  grid-template-columns: 1.6fr 1fr 1.3fr;
  gap: 48px;
  padding: 72px 24px 56px;
}

.ftr__logo {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 18px;
}
.ftr__logo-mark {
  display: inline-grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 9px;
  background: linear-gradient(135deg, var(--c-primary), var(--c-primary-l));
  color: #fff;
  font-weight: 900;
  font-size: 19px;
}
.ftr__logo-text {
  font-size: 20px;
  font-weight: 800;
  color: #fff;
}
.ftr__desc {
  max-width: 360px;
  font-size: 14.5px;
  line-height: 1.75;
  color: rgba(255, 255, 255, 0.6);
}

.ftr__socials {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 24px;
}
.ftr__social {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 12px;
  border-radius: var(--radius-s);
  background: rgba(255, 255, 255, 0.06);
  color: rgba(255, 255, 255, 0.78);
  font-size: 13px;
  text-transform: capitalize;
  transition: background var(--t-fast), color var(--t-fast),
    transform var(--t-fast);
}
.ftr__social:hover {
  background: var(--c-primary);
  color: #fff;
  transform: translateY(-2px);
}

.ftr__title {
  color: #fff;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.02em;
  margin-bottom: 20px;
}
.ftr__links li {
  margin-bottom: 12px;
}
.ftr__links a {
  font-size: 14.5px;
  color: rgba(255, 255, 255, 0.66);
}
.ftr__links a:hover {
  color: var(--c-primary-l);
}

.ftr__contact-list li {
  margin-bottom: 13px;
  font-size: 14.5px;
  line-height: 1.6;
  display: flex;
  gap: 8px;
}
.ftr__company {
  color: #fff;
  font-weight: 600;
}
.ftr__c-label {
  flex-shrink: 0;
  color: rgba(255, 255, 255, 0.45);
  min-width: 42px;
}
.ftr__contact-list a:hover {
  color: var(--c-primary-l);
}

.ftr__bottom {
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}
.ftr__bottom-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  padding: 22px 24px;
  font-size: 13.5px;
  color: rgba(255, 255, 255, 0.5);
}
.ftr__icp:hover {
  color: rgba(255, 255, 255, 0.8);
}

/* ---------- responsive ---------- */
@media (max-width: 900px) {
  .ftr__main {
    grid-template-columns: 1fr 1fr;
    gap: 40px 32px;
  }
  .ftr__about {
    grid-column: 1 / -1;
  }
}
@media (max-width: 560px) {
  .ftr__main {
    grid-template-columns: 1fr;
    padding: 52px 18px 40px;
    gap: 36px;
  }
  .ftr__bottom-inner {
    justify-content: center;
    text-align: center;
  }
}
</style>
