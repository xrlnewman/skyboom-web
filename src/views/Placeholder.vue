<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'

const route = useRoute()
const { t } = useI18n()

const pageTitle = computed(() =>
  route.meta?.titleKey ? t(route.meta.titleKey) : '',
)
</script>

<template>
  <section class="ph">
    <div class="container ph__inner">
      <div class="ph__badge">{{ pageTitle }}</div>
      <svg
        class="ph__icon"
        width="72"
        height="72"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.4"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M2 20h20" />
        <path d="M5 20V9l4-3 4 3" />
        <path d="M13 20V5l6 4v11" />
        <path d="M9 20v-4M16.5 20v-4" />
      </svg>
      <h1 class="ph__title">{{ t('common.underConstruction') }}</h1>
      <p class="ph__desc">{{ t('common.underConstructionDesc') }}</p>
      <router-link to="/" class="btn btn--primary">
        {{ t('actions.backHome') }}
      </router-link>
    </div>
  </section>
</template>

<style scoped>
.ph {
  display: grid;
  place-items: center;
  min-height: calc(100vh - var(--header-h));
  background: radial-gradient(
    120% 80% at 50% 0%,
    var(--c-bg-soft) 0%,
    #fff 55%
  );
  padding: 80px 0;
}
.ph__inner {
  text-align: center;
  max-width: 560px;
}
.ph__badge {
  display: inline-block;
  padding: 6px 16px;
  border-radius: 999px;
  background: var(--c-primary-soft);
  color: var(--c-primary);
  font-weight: 700;
  font-size: 13px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  margin-bottom: 28px;
}
.ph__icon {
  color: var(--c-primary);
  margin-bottom: 22px;
}
.ph__title {
  font-size: clamp(28px, 5vw, 40px);
  margin-bottom: 14px;
}
.ph__desc {
  color: var(--c-text-2);
  font-size: 17px;
  margin-bottom: 32px;
}
</style>
