import { defineStore } from 'pinia'
import { ref } from 'vue'

export type Locale = 'uz-latn' | 'uz-cyrl' | 'ru' | 'en'
export type Theme = 'light' | 'dark'

const LOCALE_KEY = 'ifoda-locale'
const THEME_KEY = 'ifoda-theme'

export type FlagKey = 'uz' | 'ru' | 'gb'

export const LOCALE_OPTIONS: ReadonlyArray<{
  value: Locale
  label: string
  sub: string
  flag: FlagKey
}> = [
  { value: 'uz-latn', label: "O'zbek", sub: 'Lotin', flag: 'uz' },
  { value: 'uz-cyrl', label: 'Ўзбек', sub: 'Кирилл', flag: 'uz' },
  { value: 'ru', label: 'Русский', sub: 'Russian', flag: 'ru' },
  { value: 'en', label: 'English', sub: 'English', flag: 'gb' },
]

function readLocale(): Locale {
  try {
    const v = localStorage.getItem(LOCALE_KEY)
    if (v === 'uz-latn' || v === 'uz-cyrl' || v === 'ru' || v === 'en') return v
  } catch {
    /* ignore */
  }
  return 'uz-latn'
}

function readTheme(): Theme {
  try {
    const v = localStorage.getItem(THEME_KEY)
    if (v === 'light' || v === 'dark') return v
  } catch {
    /* ignore */
  }
  try {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

function applyTheme(t: Theme) {
  try {
    document.documentElement.dataset.theme = t
    document.documentElement.style.colorScheme = t
    localStorage.setItem(THEME_KEY, t)
  } catch {
    /* ignore */
  }
}

export const useSettingsStore = defineStore('settings', () => {
  const locale = ref<Locale>(readLocale())
  const theme = ref<Theme>(readTheme())

  function setLocale(v: Locale) {
    locale.value = v
    try {
      localStorage.setItem(LOCALE_KEY, v)
    } catch {
      /* ignore */
    }
  }

  function setTheme(t: Theme) {
    theme.value = t
    applyTheme(t)
  }

  return {
    locale,
    theme,
    setLocale,
    setTheme,
  }
})
