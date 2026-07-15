import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import i18n from './i18n'
import { fetchSettings } from './composables/useSettings'
import reveal from './directives/reveal'
import './styles/global.css'

const app = createApp(App)

app.use(router)
app.use(i18n)

// Scroll-into-view entrance animation (v-reveal).
app.directive('reveal', reveal)

// Warm the settings cache before mount (non-blocking — shell has defaults).
fetchSettings()

app.mount('#app')
