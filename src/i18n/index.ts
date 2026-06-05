import { createI18n } from 'vue-i18n'
import uzLatn from './locales/uz-latn.json'
import uzCyrl from './locales/uz-cyrl.json'
import ru from './locales/ru.json'
import en from './locales/en.json'
import type { Locale } from '@/stores/settings'

export type MessageSchema = typeof uzLatn

// Map our internal locale codes to vue-i18n locale keys (same string for now).
function readInitialLocale(): Locale {
  try {
    const v = localStorage.getItem('ifoda-locale')
    if (v === 'uz-latn' || v === 'uz-cyrl' || v === 'ru' || v === 'en') return v
  } catch {
    /* ignore */
  }
  return 'uz-latn'
}

export const i18n = createI18n<[MessageSchema], Locale>({
  legacy: false,
  locale: readInitialLocale(),
  fallbackLocale: 'uz-latn',
  messages: {
    'uz-latn': uzLatn,
    'uz-cyrl': uzCyrl,
    ru: ru,
    en: en,
  },
  // Treat missing keys as warnings only, not errors — so the app still renders
  // during incremental rollout.
  missingWarn: false,
  fallbackWarn: false,
})

export function setI18nLocale(locale: Locale) {
  i18n.global.locale.value = locale
  document.documentElement.lang = locale === 'uz-cyrl' ? 'uz-Cyrl' : locale.split('-')[0]
}
