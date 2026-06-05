<template>
  <div class="ac">
    <!-- Profile strip — inline, no card -->
    <header class="ac__hero">
      <div class="ac__hero-avatar" aria-hidden="true">
        <img
          v-if="profilePictureUrl"
          :src="profilePictureUrl"
          :alt="displayName"
          class="ac__hero-avatar-img"
          loading="lazy"
          decoding="async"
        />
        <svg
          v-else
          class="ac__hero-avatar-silhouette"
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M24 26.5c5.523 0 10-4.477 10-10s-4.477-10-10-10-10 4.477-10 10 4.477 10 10 10z"
            fill="currentColor"
          />
          <path
            d="M9 44c0-8.284 6.716-15 15-15s15 6.716 15 15v0.5c0 0.276-0.224 0.5-0.5 0.5h-29c-0.276 0-0.5-0.224-0.5-0.5V44z"
            fill="currentColor"
          />
        </svg>
      </div>
      <div class="ac__hero-meta">
        <h1 class="ac__hero-name">{{ displayName }}</h1>
        <p v-if="auth.user?.phone_number || auth.user?.role" class="ac__hero-sub">
          <span v-if="auth.user?.phone_number" class="ac__hero-phone">{{
            auth.user?.phone_number
          }}</span>
          <span
            v-if="auth.user?.phone_number && auth.user?.role"
            class="ac__hero-dot"
            aria-hidden="true"
            >·</span
          >
          <span v-if="auth.user?.role" class="ac__hero-role">{{ auth.user?.role }}</span>
        </p>
      </div>
    </header>

    <!-- Settings -->
    <section class="ac__section">
      <h2 class="ac__section-label">{{ t('account.settings.title') }}</h2>

      <div class="ac__card">
        <!-- Theme row -->
        <button class="ac__row" type="button" @click="themeSheetOpen = true">
          <span class="ac__row-icon ac__row-icon--theme" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <circle cx="12" cy="12" r="4" />
              <path
                d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"
              />
            </svg>
          </span>
          <span class="ac__row-text">
            <span class="ac__row-label">{{ t('account.settings.theme') }}</span>
            <span class="ac__row-value">{{ themeLabel }}</span>
          </span>
          <svg
            class="ac__row-chev"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>

        <div class="ac__divider" aria-hidden="true" />

        <!-- Language row -->
        <button class="ac__row" type="button" @click="localeSheetOpen = true">
          <span class="ac__row-icon ac__row-icon--lang" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M2 12h20" />
              <path
                d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"
              />
            </svg>
          </span>
          <span class="ac__row-text">
            <span class="ac__row-label">{{ t('account.settings.language') }}</span>
            <span class="ac__row-value">{{ currentLocaleLabel }}</span>
          </span>
          <svg
            class="ac__row-chev"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>
    </section>

    <!-- Logout action -->
    <button class="ac__logout" type="button" @click="handleLogout">
      <span class="ac__logout-icon" aria-hidden="true">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
      </span>
      <span class="ac__logout-text">{{ t('account.logout.cta') }}</span>
    </button>

    <p class="ac__version">{{ t('account.version', { version: APP_VERSION }) }}</p>

    <!-- ===== Theme sheet ===== -->
    <teleport to="body">
      <div
        v-if="themeSheetOpen"
        class="ac__sheet-overlay"
        role="dialog"
        aria-modal="true"
        aria-labelledby="theme-sheet-title"
        @click.self="themeSheetOpen = false"
      >
        <div class="ac__sheet" @click.stop>
          <div class="ac__sheet-handle" aria-hidden="true" />
          <div class="ac__sheet-head">
            <h3 id="theme-sheet-title" class="ac__sheet-title">{{ t('account.themeSheet.title') }}</h3>
            <button
              class="ac__sheet-close"
              type="button"
              :aria-label="t('account.common.close')"
              @click="themeSheetOpen = false"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          <div class="ac__sheet-options">
            <button
              v-for="opt in THEME_OPTIONS"
              :key="opt.value"
              type="button"
              class="ac__opt"
              :class="{ 'ac__opt--active': settings.theme === opt.value }"
              @click="onPickTheme(opt.value)"
            >
              <span class="ac__opt-icon" :class="`ac__opt-icon--${opt.value}`" aria-hidden="true">
                <svg
                  v-if="opt.value === 'light'"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <circle cx="12" cy="12" r="4" />
                  <path
                    d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"
                  />
                </svg>
                <svg
                  v-else
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              </span>
              <span class="ac__opt-text">
                <span class="ac__opt-label">{{ opt.label }}</span>
                <span class="ac__opt-sub">{{ opt.sub }}</span>
              </span>
              <span class="ac__opt-check" aria-hidden="true">
                <svg
                  v-if="settings.theme === opt.value"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.6"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </span>
            </button>
          </div>
        </div>
      </div>
    </teleport>

    <!-- ===== Language sheet ===== -->
    <teleport to="body">
      <div
        v-if="localeSheetOpen"
        class="ac__sheet-overlay"
        role="dialog"
        aria-modal="true"
        aria-labelledby="locale-sheet-title"
        @click.self="localeSheetOpen = false"
      >
        <div class="ac__sheet" @click.stop>
          <div class="ac__sheet-handle" aria-hidden="true" />
          <div class="ac__sheet-head">
            <h3 id="locale-sheet-title" class="ac__sheet-title">{{ t('account.localeSheet.title') }}</h3>
            <button
              class="ac__sheet-close"
              type="button"
              :aria-label="t('account.common.close')"
              @click="localeSheetOpen = false"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          <div class="ac__sheet-options">
            <button
              v-for="opt in LOCALE_OPTIONS"
              :key="opt.value"
              type="button"
              class="ac__opt"
              :class="{ 'ac__opt--active': settings.locale === opt.value }"
              @click="onPickLocale(opt.value)"
            >
              <span class="ac__opt-flag" aria-hidden="true">
                <FlagIcon :code="opt.flag" />
              </span>
              <span class="ac__opt-text">
                <span class="ac__opt-label">{{ opt.label }}</span>
                <span class="ac__opt-sub">{{ opt.sub }}</span>
              </span>
              <span class="ac__opt-check" aria-hidden="true">
                <svg
                  v-if="settings.locale === opt.value"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.6"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </span>
            </button>
          </div>
        </div>
      </div>
    </teleport>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useChatStore } from '../stores/chat'
import { useUiStore } from '../stores/ui'
import { useProductsStore } from '../stores/products'
import { useCartStore } from '../stores/cart'
import { useSettingsStore, LOCALE_OPTIONS, type Locale, type Theme } from '../stores/settings'
import FlagIcon from '../components/FlagIcon.vue'
import { APP_VERSION } from '../version'

const { t } = useI18n()
const router = useRouter()
const auth = useAuthStore()
const chat = useChatStore()
const ui = useUiStore()
const productsStore = useProductsStore()
const cart = useCartStore()
const settings = useSettingsStore()

const platform = __IFODA_PLATFORM__

const themeSheetOpen = ref(false)
const localeSheetOpen = ref(false)

const THEME_OPTIONS = computed<ReadonlyArray<{ value: Theme; label: string; sub: string }>>(() => [
  {
    value: 'light',
    label: t('account.themeSheet.options.light.label'),
    sub: t('account.themeSheet.options.light.sub'),
  },
  {
    value: 'dark',
    label: t('account.themeSheet.options.dark.label'),
    sub: t('account.themeSheet.options.dark.sub'),
  },
])

const fallbackUserName = computed(() => t('account.profile.fallbackName'))

const displayName = computed(() => {
  return auth.user?.full_name || auth.user?.first_name || fallbackUserName.value
})

const initials = computed(() => {
  const name = displayName.value.trim()
  if (!name || name === fallbackUserName.value) return 'IF'
  const parts = name.split(/\s+/).filter(Boolean)
  const first = parts[0]?.[0] ?? ''
  const second = parts[1]?.[0] ?? ''
  return (first + second).toUpperCase() || 'IF'
})

// Future-ready: when API exposes a profile picture, this picks it up automatically.
const profilePictureUrl = computed<string | null>(() => {
  const u = auth.user as unknown as {
    profile_picture?: string | null
    avatar?: string | null
  } | null
  return u?.profile_picture || u?.avatar || null
})

const themeLabel = computed(() => {
  return (
    THEME_OPTIONS.value.find((o) => o.value === settings.theme)?.label ??
    t('account.themeSheet.options.light.label')
  )
})

const currentLocaleLabel = computed(() => {
  const opt = LOCALE_OPTIONS.find((o) => o.value === settings.locale)
  return opt ? `${opt.label} (${opt.sub})` : "O'zbek (Lotin)"
})

function onPickTheme(t: Theme) {
  settings.setTheme(t)
  themeSheetOpen.value = false
}

function onPickLocale(l: Locale) {
  settings.setLocale(l)
  localeSheetOpen.value = false
}

onMounted(async () => {
  try {
    if (auth.accessToken && !auth.user) {
      await auth.fetchCurrentUser()
    }
  } catch {
    // ignore
  }
})

async function handleLogout() {
  const ok = await ui.confirm({
    title: t('account.logout.confirmTitle'),
    message: t('account.logout.confirmMessage'),
    confirmText: t('account.logout.confirmCta'),
    cancelText: t('account.common.cancel'),
  })
  if (!ok) return
  chat.reset()
  productsStore.reset()
  await cart.reset()
  await auth.logout()
  await router.push('/login')
}
</script>

<style scoped>
.ac {
  height: 100%;
  /* Profile sahifa scrollsiz — content app-shell ichiga sig'sin.
     min-height: 100vh viewport balandligini majburlardi va spurious scroll
     yaratardi (TopBar/BottomNav hisobga olinmasdan). */
  overflow: hidden;
  padding: calc(var(--safe-top, 0px) + 16px) 16px calc(20px + var(--safe-bottom, 0px)) 16px;
  background: var(--bg);
  display: flex;
  flex-direction: column;
  gap: 14px;
}

/* ----- Profile strip (inline, no card) ----- */
.ac__hero {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 4px 18px;
  border-bottom: 0.5px solid var(--separator);
  margin-bottom: 4px;
}

.ac__hero-avatar {
  position: relative;
  width: 52px;
  height: 52px;
  border-radius: 50%;
  overflow: hidden;
  background: color-mix(in srgb, var(--brand) 14%, var(--bg-elevated));
  color: var(--brand);
  flex-shrink: 0;
  display: grid;
  place-items: end center;
  /* Subtle inner ring — premium, not loud */
  box-shadow: inset 0 0 0 0.5px color-mix(in srgb, #000 10%, transparent);
}

.ac__hero-avatar-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.ac__hero-avatar-silhouette {
  width: 110%;
  height: 110%;
  margin-bottom: -6%;
  display: block;
  /* Silhouette extends slightly past the circle so head + shoulders fit naturally,
     same crop as iOS Contacts / Telegram default avatar. */
}

.ac__hero-meta {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.ac__hero-name {
  margin: 0;
  font-family: var(--font-display, var(--font-sans));
  font-size: 22px;
  font-weight: 600;
  line-height: 1.15;
  letter-spacing: -0.025em;
  color: var(--text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ac__hero-sub {
  margin: 0;
  font-family: var(--font-sans);
  font-size: 13.5px;
  line-height: 1.3;
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px;
}

.ac__hero-phone {
  font-variant-numeric: tabular-nums;
}

.ac__hero-dot {
  color: var(--text-tertiary, var(--text-secondary));
  opacity: 0.5;
  user-select: none;
}

.ac__hero-role {
  text-transform: lowercase;
  font-weight: 500;
}

/* ----- Settings section ----- */
.ac__section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ac__section-label {
  margin: 0 4px;
  font-family: var(--font-sans);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--text-secondary);
}

.ac__card {
  background: var(--surface);
  border: 1px solid var(--separator);
  border-radius: 18px;
  overflow: hidden;
}

.ac__row {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  border: none;
  background: transparent;
  cursor: pointer;
  text-align: left;
  -webkit-tap-highlight-color: transparent;
  transition: background 180ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
.ac__row:active {
  background: color-mix(in srgb, var(--text) 5%, transparent);
}

.ac__row-icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  color: var(--brand);
}
.ac__row-icon svg {
  width: 20px;
  height: 20px;
}
.ac__row-icon--theme {
  background: color-mix(in srgb, #eab308 18%, transparent);
  color: #b8860b;
}
.ac__row-icon--lang {
  background: var(--brand-tint, color-mix(in srgb, var(--brand) 14%, transparent));
  color: var(--brand);
}

.ac__row-text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.ac__row-label {
  font-family: var(--font-sans);
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--text);
}

.ac__row-value {
  font-family: var(--font-sans);
  font-size: 13px;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ac__row-chev {
  width: 16px;
  height: 16px;
  color: var(--text-tertiary, var(--text-secondary));
  flex-shrink: 0;
}

.ac__divider {
  height: 1px;
  background: var(--separator);
  margin-left: 66px;
}

/* ----- Logout button ----- */
.ac__logout {
  width: 100%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: 52px;
  padding: 0 18px;
  background: var(--surface);
  color: var(--danger);
  border: 1px solid color-mix(in srgb, var(--danger) 30%, var(--separator));
  border-radius: 16px;
  font-family: var(--font-sans);
  font-size: 15px;
  font-weight: 700;
  letter-spacing: -0.01em;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition:
    background 180ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    border-color 180ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    transform 120ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
.ac__logout:hover,
.ac__logout:focus-visible {
  background: color-mix(in srgb, var(--danger) 7%, var(--surface));
  border-color: color-mix(in srgb, var(--danger) 45%, var(--separator));
}
.ac__logout:active {
  transform: scale(0.985);
}
.ac__logout-icon {
  width: 22px;
  height: 22px;
  display: grid;
  place-items: center;
  color: var(--danger);
}
.ac__logout-icon svg {
  width: 20px;
  height: 20px;
}

/* ----- Version footer ----- */
.ac__version {
  margin: auto auto 0;
  text-align: center;
  font-family: var(--font-sans);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--text-tertiary, var(--text-secondary));
  font-variant-numeric: tabular-nums;
}

/* ===== Sheets (theme + language) ===== */
.ac__sheet-overlay {
  position: fixed;
  inset: 0;
  z-index: 11000;
  background: color-mix(in srgb, #000 38%, transparent);
  backdrop-filter: blur(14px) saturate(160%);
  -webkit-backdrop-filter: blur(14px) saturate(160%);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding: 0;
  animation: ac-overlay-in 240ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}

@keyframes ac-overlay-in {
  0% {
    background: transparent;
    backdrop-filter: blur(0) saturate(100%);
    -webkit-backdrop-filter: blur(0) saturate(100%);
  }
  100% {
    background: color-mix(in srgb, #000 38%, transparent);
    backdrop-filter: blur(14px) saturate(160%);
    -webkit-backdrop-filter: blur(14px) saturate(160%);
  }
}

.ac__sheet {
  width: 100%;
  max-width: 520px;
  background: var(--surface);
  border-top-left-radius: 24px;
  border-top-right-radius: 24px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding-bottom: var(--safe-bottom, 0px);
  animation: ac-sheet-up 320ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}

@keyframes ac-sheet-up {
  0% {
    transform: translateY(100%);
  }
  100% {
    transform: translateY(0);
  }
}

.ac__sheet-handle {
  width: 36px;
  height: 5px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--text) 22%, transparent);
  margin: 8px auto 4px;
  flex-shrink: 0;
}

.ac__sheet-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 16px 14px;
}
.ac__sheet-title {
  margin: 0;
  font-family: var(--font-display, var(--font-sans));
  font-size: 18px;
  font-weight: 700;
  color: var(--text);
  letter-spacing: -0.02em;
}
.ac__sheet-close {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  border: none;
  background: color-mix(in srgb, var(--text) 6%, transparent);
  color: var(--text);
  cursor: pointer;
  display: grid;
  place-items: center;
}
.ac__sheet-close:active {
  background: color-mix(in srgb, var(--text) 12%, transparent);
}
.ac__sheet-close svg {
  width: 18px;
  height: 18px;
}

.ac__sheet-options {
  display: flex;
  flex-direction: column;
  padding: 0 8px 16px;
}

.ac__opt {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 12px;
  border: none;
  background: transparent;
  border-radius: 14px;
  cursor: pointer;
  text-align: left;
  -webkit-tap-highlight-color: transparent;
  transition:
    background 180ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    transform 120ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
.ac__opt:active {
  transform: scale(0.99);
  background: color-mix(in srgb, var(--text) 5%, transparent);
}
.ac__opt--active {
  background: color-mix(in srgb, var(--brand) 7%, transparent);
}

.ac__opt-icon {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  background: var(--bg-elevated);
  border: 1px solid var(--separator);
  color: var(--text-secondary);
}
.ac__opt-icon svg {
  width: 22px;
  height: 22px;
}
.ac__opt-icon--light {
  background: linear-gradient(135deg, #fef9c3 0%, #fde68a 100%);
  border-color: rgba(245, 158, 11, 0.4);
  color: #b8860b;
}
.ac__opt-icon--dark {
  background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
  border-color: rgba(148, 163, 184, 0.4);
  color: #e2e8f0;
}

.ac__opt-flag {
  width: 40px;
  height: 28px;
  border-radius: 6px;
  overflow: hidden;
  flex-shrink: 0;
  background: var(--bg-elevated);
  box-shadow:
    inset 0 0 0 0.5px color-mix(in srgb, #000 12%, transparent),
    0 1px 2px color-mix(in srgb, #000 8%, transparent);
}

.ac__opt-text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.ac__opt-label {
  font-family: var(--font-sans);
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--text);
}

.ac__opt-sub {
  font-family: var(--font-sans);
  font-size: 12.5px;
  color: var(--text-secondary);
}

.ac__opt-check {
  width: 24px;
  height: 24px;
  display: grid;
  place-items: center;
  color: var(--brand);
  flex-shrink: 0;
}
.ac__opt-check svg {
  width: 20px;
  height: 20px;
  animation: ac-check-in 240ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}

@keyframes ac-check-in {
  0% {
    transform: scale(0.4);
    opacity: 0;
  }
  60% {
    transform: scale(1.15);
    opacity: 1;
  }
  100% {
    transform: scale(1);
  }
}
</style>
