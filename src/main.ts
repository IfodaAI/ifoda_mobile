import { createApp } from 'vue'
import { createPinia } from 'pinia'
import * as Sentry from '@sentry/vue'

import './assets/styles/tokens.platform.css'
import App from './App.vue'

// Apply stored theme BEFORE Vue mounts to avoid a light-mode flash on first paint.
;(() => {
  try {
    const stored = localStorage.getItem('ifoda-theme')
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    const theme = stored === 'light' || stored === 'dark' ? stored : prefersDark ? 'dark' : 'light'
    document.documentElement.dataset.theme = theme
    document.documentElement.style.colorScheme = theme
  } catch {
    // ignore (SSR / private mode)
  }
})()
import router from './router'
import { humanizeApiError, isGloballyHandled } from './utils/errors'
import { devWarn } from './utils/devLog'
import { useUiStore } from './stores/ui'
import { App as CapApp } from '@capacitor/app'
import { StatusBar, Style as StatusBarStyle } from '@capacitor/status-bar'
import { Capacitor, registerPlugin } from '@capacitor/core'

interface ThemeBarsPlugin {
  setTheme(options: { isDark: boolean }): Promise<void>
}
// Used only as a fallback when no route is active yet (boot). Per-route bar
// colors are handled by composables/useSystemBars.ts via setColors().
const ThemeBars = registerPlugin<ThemeBarsPlugin>('ThemeBars')
import { sentryBeforeSend } from './utils/sentryRedact'
// Import env early so misconfigured production builds fail at boot,
// before any network call is made with a wrong endpoint.
import './utils/env'
import { i18n, setI18nLocale } from './i18n'

const app = createApp(App)

const sentryDsn = import.meta.env.VITE_SENTRY_DSN
if (typeof sentryDsn === 'string' && sentryDsn.trim().length > 0) {
  Sentry.init({
    app,
    dsn: sentryDsn.trim(),
    environment: import.meta.env.MODE,
    attachProps: false,
    // Never include raw request/response bodies in errors or breadcrumbs —
    // they may contain tokens, phone numbers, or chat content.
    sendDefaultPii: false,
    integrations: [Sentry.browserTracingIntegration({ router })],
    beforeSend: sentryBeforeSend,
    beforeBreadcrumb(breadcrumb) {
      const data = breadcrumb.data as Record<string, unknown> | undefined
      if (data) {
        for (const k of ['url', 'to', 'from', 'href']) {
          const v = data[k]
          if (typeof v === 'string' && v.includes('?')) {
            // Inline redaction of query tokens in navigation/http breadcrumbs
            data[k] = v.replace(
              /([?&](?:token|access_token|refresh_token|ticket|code|otp)=)[^&\s"']+/gi,
              '$1[REDACTED]',
            )
          }
        }
      }
      return breadcrumb
    },
  })
}

app.use(createPinia())
app.use(router)
app.use(i18n)

// Keep vue-i18n locale in sync with the settings store. Loaded via a tiny
// post-mount subscription so the initial locale (read in i18n module) and any
// later changes from the AccountView language sheet both flow through.
import { useSettingsStore } from './stores/settings'
import { watch } from 'vue'

// Android hardware back button:
// - If router has history: go back
// - If not: go to /products
// - On /products: double-press to exit (prevents accidental exits)
try {
  let lastBackAt = 0
  let lastHintAt = 0
  CapApp.addListener('backButton', () => {
    try {
      const t = Date.now()
      // Debounce noisy multi-clicks
      if (t - lastBackAt < 250) return
      lastBackAt = t

      const state = router.options.history.state
      const canGoBack = Boolean(state.back)
      if (canGoBack) {
        router.back()
        return
      }
      const path = router.currentRoute.value.path
      if (path !== '/products') {
        router.replace('/products')
        return
      }

      // On home: require double press to exit
      const ui = useUiStore()
      if (t - lastHintAt < 1800) {
        CapApp.exitApp()
      } else {
        lastHintAt = t
        ui.toastOnce('exit-hint', 'Chiqish uchun yana bir marta bosing.', 'info', 1800, 1800)
      }
    } catch (e) {
      devWarn('backButton handler failed', e)
    }
  })
} catch {
  // Web: ignore
}

// Global runtime error handlers (production-friendly UX).
// Axios network/5xx errors are already toasted by the API interceptor;
// we suppress them here to avoid double-toasts.
window.addEventListener('unhandledrejection', (event) => {
  try {
    if (isGloballyHandled(event.reason)) return
    const ui = useUiStore()
    const msg = humanizeApiError(event.reason) ?? 'Kutilmagan xatolik. Qayta urinib ko‘ring.'
    ui.toastOnce('unhandledrejection', msg, 'error', 4200, 8000)
  } catch {
    // ignore (store not ready)
  }
  if (import.meta.env.DEV) console.error('[unhandledrejection]', event.reason)
})

window.addEventListener('error', (event) => {
  try {
    const err = (event as ErrorEvent).error
    if (isGloballyHandled(err)) return
    const ui = useUiStore()
    const msg = humanizeApiError(err) ?? 'Kutilmagan xatolik. Qayta urinib ko‘ring.'
    ui.toastOnce('window-error', msg, 'error', 4200, 8000)
  } catch {
    // ignore (store not ready)
  }
  if (import.meta.env.DEV) console.error('[window.error]', event)
})

app.mount('#app')

// Sync vue-i18n locale with settings store (so the language sheet in
// AccountView updates the UI without a reload).
{
  const settings = useSettingsStore()
  setI18nLocale(settings.locale)
  watch(
    () => settings.locale,
    (next) => setI18nLocale(next),
  )
}

// Status bar icon brightness mirrors the active in-app theme so manual
// overrides (useTheme: 'light'/'dark') stay in sync. Background color is
// painted by MainActivity's custom backdrop views (Android 15+ ignores
// setBackgroundColor) — we don't fight it here.
if (Capacitor.isNativePlatform()) {
  const applyStatusBar = () => {
    const isDark = document.documentElement.dataset.theme === 'dark'
    // Status bar icon brightness (Style.Light = dark icons on light bg).
    StatusBar.setStyle({
      style: isDark ? StatusBarStyle.Dark : StatusBarStyle.Light,
    }).catch(() => {})
    // Native bar backdrop colors (Android 15+ painted by MainActivity).
    if (Capacitor.getPlatform() === 'android') {
      ThemeBars.setTheme({ isDark }).catch(() => {})
    }
  }
  applyStatusBar()

  const observer = new MutationObserver(applyStatusBar)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
}
