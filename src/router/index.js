import { watch } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import DefaultLayout from '@/layouts/DefaultLayout.vue'
import Home from '@/views/Home.vue'
import i18n from '@/i18n'

// 业务页由 Wave2 各 agent 创建对应 view（懒加载，dev 按需解析）。
const routes = [
  {
    path: '/',
    component: DefaultLayout,
    children: [
      { path: '', name: 'home', component: Home, meta: { titleKey: 'nav.home' } },
      { path: 'products', name: 'products', component: () => import('@/views/Products.vue'), meta: { titleKey: 'nav.products' } },
      { path: 'products/:id', name: 'product-detail', component: () => import('@/views/ProductDetail.vue'), meta: { titleKey: 'nav.products' } },
      { path: 'news', name: 'news', component: () => import('@/views/News.vue'), meta: { titleKey: 'nav.news' } },
      { path: 'news/:id', name: 'news-detail', component: () => import('@/views/ArticleDetail.vue'), meta: { titleKey: 'nav.news' } },
      { path: 'cases', name: 'cases', component: () => import('@/views/Cases.vue'), meta: { titleKey: 'nav.cases' } },
      { path: 'cases/:id', name: 'case-detail', component: () => import('@/views/ArticleDetail.vue'), meta: { titleKey: 'nav.cases' } },
      { path: 'about', name: 'about', component: () => import('@/views/About.vue'), meta: { titleKey: 'nav.about' } },
      { path: 'service', name: 'service', component: () => import('@/views/Service.vue'), meta: { titleKey: 'nav.service' } },
      { path: 'contact', name: 'contact', component: () => import('@/views/Contact.vue'), meta: { titleKey: 'nav.contact' } },
    ],
  },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    return { top: 0 }
  },
})

// ---- SEO: 标题随路由 + 语言同步 ----
function applyTitle(route) {
  // 品牌名随语言：英文站用 Skyboom，中文站用「天舶重工 Skyboom」
  const base = i18n.global.locale.value === 'en' ? 'Skyboom' : '天舶重工 Skyboom'
  const key = route?.meta?.titleKey
  let label = ''
  if (key) {
    try {
      const translated = i18n.global.t(key)
      if (translated && translated !== key) label = translated
    } catch {
      label = ''
    }
  }
  document.title = label ? `${label} | ${base}` : base
}
router.afterEach((to) => applyTitle(to))
// 同页切换语言时 afterEach 不会重跑，这里监听 locale 主动刷新标题
watch(() => i18n.global.locale.value, () => applyTitle(router.currentRoute.value))

export default router
