import { watch } from 'vue'
import { useRoute } from 'vue-router'
import { Capacitor, registerPlugin } from '@capacitor/core'

// Per-route system bar colors. Each route may declare:
//   meta: { bars: { status: '--brand', nav: '--surface-container' } }
// Defaults are used when omitted. Values can be CSS variable names (starting
// with `--`) or raw color strings (e.g. '#16A34A', 'rgb(...)').
export interface RouteBarColors {
  status?: string
  nav?: string
}

declare module 'vue-router' {
  interface RouteMeta {
    bars?: RouteBarColors
  }
}

interface ThemeBarsPlugin {
  setTheme(opts: { isDark: boolean }): Promise<void>
  setColors(opts: { statusColor: string; navColor: string; isDark: boolean }): Promise<void>
}
const ThemeBars = registerPlugin<ThemeBarsPlugin>('ThemeBars')

const DEFAULT_STATUS = '--bg'
const DEFAULT_NAV = '--surface-container'

// Probe a CSS color into a concrete `#RRGGBB` string. Accepts either a CSS
// variable name (`--bg`) or a raw color (`#16A34A`, `rgb(...)`, `oklch(...)`).
// Using a probe div lets the browser resolve any color syntax — we then read
// the normalized `rgb(R, G, B)` from getComputedStyle.
function resolveColorToHex(value: string): string {
  const probe = document.createElement('div')
  probe.style.color = value.startsWith('--') ? `var(${value})` : value
  probe.style.position = 'fixed'
  probe.style.visibility = 'hidden'
  probe.style.pointerEvents = 'none'
  document.body.appendChild(probe)
  const computed = getComputedStyle(probe).color
  document.body.removeChild(probe)

  const nums = computed.match(/\d+(?:\.\d+)?/g)
  if (!nums || nums.length < 3) return '#000000'
  const r = Math.round(Number(nums[0]))
  const g = Math.round(Number(nums[1]))
  const b = Math.round(Number(nums[2]))
  const hex = (n: number) =>
    Math.max(0, Math.min(255, n))
      .toString(16)
      .padStart(2, '0')
  return `#${hex(r)}${hex(g)}${hex(b)}`
}

function isDarkTheme(): boolean {
  return document.documentElement.dataset.theme === 'dark'
}

// Applies the active route's bar colors. Safe to call repeatedly; the native
// side just paints the backdrop views — no allocations or animations.
function applyBarsForRoute(bars: RouteBarColors | undefined) {
  if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== 'android') return
  const statusToken = bars?.status ?? DEFAULT_STATUS
  const navToken = bars?.nav ?? DEFAULT_NAV
  const statusColor = resolveColorToHex(statusToken)
  const navColor = resolveColorToHex(navToken)
  ThemeBars.setColors({ statusColor, navColor, isDark: isDarkTheme() }).catch(() => {})
}

// Watch route + theme; whenever either flips, repaint native bars from CSS
// tokens. Designed to be called once at App.vue setup.
export function useSystemBars() {
  const route = useRoute()

  watch(
    () => route.meta.bars,
    (next) => applyBarsForRoute(next),
    { immediate: true, deep: true },
  )

  // data-theme attribute flips when user toggles light/dark — re-resolve so
  // overridden colors swap to their dark/light counterparts automatically
  // (since they're CSS variables).
  const themeObserver = new MutationObserver(() => applyBarsForRoute(route.meta.bars))
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  })
}
