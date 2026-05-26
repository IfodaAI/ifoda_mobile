import { ref, watch, onMounted, onUnmounted } from 'vue'

export type ThemeMode = 'light' | 'dark' | 'system'
type ResolvedTheme = 'light' | 'dark'

const STORAGE_KEY = 'ifoda-theme'

// Module-level singleton: every component that calls useTheme shares the same
// reactive refs. This keeps the theme toggle in sync across the app and avoids
// the listener-per-call overhead.
const mode = ref<ThemeMode>(readStored())
const systemPrefersDark = ref(false)
const resolved = ref<ResolvedTheme>('light')

function readStored(): ThemeMode {
  if (typeof localStorage === 'undefined') return 'system'
  const v = localStorage.getItem(STORAGE_KEY)
  return v === 'light' || v === 'dark' || v === 'system' ? v : 'system'
}

function applyTheme(t: ResolvedTheme) {
  if (typeof document === 'undefined') return
  document.documentElement.dataset.theme = t
  document.documentElement.style.colorScheme = t
}

function resolve(): ResolvedTheme {
  if (mode.value === 'system') return systemPrefersDark.value ? 'dark' : 'light'
  return mode.value
}

let mediaQuery: MediaQueryList | null = null
let mediaListener: ((e: MediaQueryListEvent) => void) | null = null
let initialized = false

function initOnce() {
  if (initialized || typeof window === 'undefined') return
  initialized = true

  mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
  systemPrefersDark.value = mediaQuery.matches
  mediaListener = (e) => {
    systemPrefersDark.value = e.matches
  }
  mediaQuery.addEventListener('change', mediaListener)

  // Recompute resolved theme whenever mode or system pref changes.
  watch(
    [mode, systemPrefersDark],
    () => {
      resolved.value = resolve()
      applyTheme(resolved.value)
      if (mode.value === 'system') {
        localStorage.removeItem(STORAGE_KEY)
      } else {
        localStorage.setItem(STORAGE_KEY, mode.value)
      }
    },
    { immediate: true },
  )
}

export function useTheme() {
  onMounted(initOnce)
  onUnmounted(() => {
    // Singleton — only tear down if no components are using it.
    // For simplicity we keep listener for app lifetime.
  })

  return {
    mode,
    resolved,
    isDark: () => resolved.value === 'dark',
    setMode(m: ThemeMode) {
      mode.value = m
    },
    toggle() {
      // System → opposite of current resolved.
      // Light → dark, Dark → light.
      mode.value = resolved.value === 'dark' ? 'light' : 'dark'
    },
  }
}
