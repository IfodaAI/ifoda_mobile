<template>
  <div class="login">
    <!-- Decorative top glow -->
    <div class="login__bg" aria-hidden="true">
      <div class="login__glow login__glow--1" />
      <div class="login__glow login__glow--2" />
    </div>

    <main class="login__inner">
      <!-- Hero -->
      <section class="login__hero">
        <div class="login__mark" aria-hidden="true">
          <img src="/logo.png" alt="Ifoda" class="login__logo" />
        </div>

        <h1 class="login__title">{{ t('login.title') }}</h1>
        <p class="login__tagline">{{ t('login.tagline') }}</p>
      </section>

      <!-- Action zone -->
      <section class="login__action">
        <Transition name="swap" mode="out-in">
          <!-- Polling state -->
          <Card v-if="isPolling" key="polling" variant="glass" class="login__polling">
            <div class="login__polling-inner">
              <Spinner size="md" />
              <div class="login__polling-text">
                <div class="login__polling-title">{{ t('login.polling.title') }}</div>
                <div class="login__polling-sub">
                  {{ t('login.polling.subtitle') }} ·
                  <span class="login__mono">{{ pollingSeconds }}s</span>
                </div>
              </div>
            </div>
            <Progress indeterminate />
            <div class="login__polling-actions">
              <Button variant="ghost" size="sm" @click="cancelPolling">{{ t('login.cta.cancel') }}</Button>
            </div>
          </Card>

          <!-- Default CTA -->
          <div v-else key="cta" class="login__cta">
            <Alert v-if="error" tone="danger" :message="error" dismissible @dismiss="error = ''" />

            <Button size="lg" block :loading="isLoading" @click="handleLogin">
              <template #leading>
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm4.83 6.84-1.62 7.67c-.12.55-.45.68-.91.42l-2.52-1.86-1.21 1.17c-.13.13-.25.25-.5.25l.18-2.56 4.67-4.22c.2-.18-.04-.28-.32-.1l-5.77 3.63-2.49-.78c-.54-.17-.55-.54.11-.8l9.74-3.76c.45-.17.84.1.69.93Z"
                  />
                </svg>
              </template>
              {{ t('login.cta.continue') }}
            </Button>

            <div class="login__trust">
              <div class="login__trust-item">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <rect x="3" y="11" width="18" height="11" rx="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                <span>{{ t('login.trust.passwordless') }}</span>
              </div>
              <div class="login__trust-divider" />
              <div class="login__trust-item">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                <span>{{ t('login.trust.fast') }}</span>
              </div>
            </div>
          </div>
        </Transition>
      </section>

      <!-- Footer -->
      <footer class="login__footer">
        <button class="login__privacy" type="button" @click="isPrivacyOpen = true">
          {{ t('login.privacy.title') }}
        </button>
      </footer>
    </main>

    <!-- Privacy policy sheet -->
    <Sheet
      v-model="isPrivacyOpen"
      :title="t('login.privacy.title')"
      :subtitle="t('login.privacy.subtitle')"
    >
      <p class="login__policy-text">
        {{ t('login.privacy.intro') }}
      </p>

      <h3 class="login__policy-h">{{ t('login.privacy.storedHeading') }}</h3>
      <ListItem
        :title="t('login.privacy.items.telegram.title')"
        :subtitle="t('login.privacy.items.telegram.subtitle')"
        no-border
        chevron
      >
        <template #leading>
          <div
            class="login__policy-icon"
            style="background: var(--brand-tint); color: var(--brand)"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M4.5 20c1.7-3.1 4.3-4.75 7.5-4.75s5.8 1.65 7.5 4.75" />
            </svg>
          </div>
        </template>
      </ListItem>
      <ListItem
        :title="t('login.privacy.items.tokens.title')"
        :subtitle="t('login.privacy.items.tokens.subtitle')"
        no-border
        chevron
      >
        <template #leading>
          <div
            class="login__policy-icon"
            style="background: rgba(0, 122, 255, 0.14); color: var(--info)"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <rect x="3" y="11" width="18" height="11" rx="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </div>
        </template>
      </ListItem>
      <ListItem
        :title="t('login.privacy.items.camera.title')"
        :subtitle="t('login.privacy.items.camera.subtitle')"
        no-border
        chevron
      >
        <template #leading>
          <div
            class="login__policy-icon"
            style="background: rgba(245, 158, 11, 0.14); color: var(--accent)"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path
                d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"
              />
              <circle cx="12" cy="13" r="4" />
            </svg>
          </div>
        </template>
      </ListItem>

      <Alert tone="info" style="margin-top: 12px">
        {{ t('login.privacy.note') }}
      </Alert>

      <template #footer>
        <Button block @click="isPrivacyOpen = false">{{ t('login.privacy.acknowledge') }}</Button>
      </template>
    </Sheet>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { Preferences } from '@capacitor/preferences'
import { useAuthStore } from '../stores/auth'
import { openExternalUrl } from '../utils/openExternalUrl'
import { devLog } from '../utils/devLog'
import { humanizeApiError } from '../utils/errors'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Sheet } from '@/components/ui/Sheet'
import { Alert } from '@/components/ui/Alert'
import { Spinner } from '@/components/ui/Spinner'
import { Progress } from '@/components/ui/Progress'
import { ListItem } from '@/components/ui/ListItem'

const { t } = useI18n()
const router = useRouter()
const auth = useAuthStore()

const isLoading = ref(false)
const isPolling = ref(false)
const error = ref('')
const pollingToken = ref('')
const isPrivacyOpen = ref(false)
const pollingSeconds = ref(0)
let isCheckingAuth = false
let pollingInterval: ReturnType<typeof setTimeout> | null = null

async function handleLogin() {
  try {
    isLoading.value = true
    error.value = ''

    const { token, tg_url } = await auth.initTelegramLogin()
    pollingToken.value = token

    await Preferences.set({
      key: 'polling_token',
      value: JSON.stringify({ token, timestamp: Date.now() }),
    })
    devLog('[Login] Polling token saved:', token)

    await openExternalUrl(tg_url)
    await startPolling(token)
  } catch (err) {
    error.value = humanizeApiError(err) ?? t('login.error.network')
    if (import.meta.env.DEV) console.error('Login error:', err)
  } finally {
    isLoading.value = false
  }
}

function clearPollingInterval() {
  if (pollingInterval) {
    clearTimeout(pollingInterval)
    pollingInterval = null
  }
}

function cancelPolling() {
  clearPollingInterval()
  isPolling.value = false
  Preferences.remove({ key: 'polling_token' }).catch(() => {
    /* noop */
  })
}

const POLL_BASE_MS = 3_000
const POLL_MAX_INTERVAL_MS = 24_000
const POLL_MAX_WINDOW_MS = 5 * 60 * 1000

async function startPolling(token: string) {
  isPolling.value = true
  pollingSeconds.value = 0
  clearPollingInterval()

  const startedAt = Date.now()
  let consecutiveFailures = 0

  const stop = (msg?: string) => {
    clearPollingInterval()
    isPolling.value = false
    if (msg) error.value = msg
    Preferences.remove({ key: 'polling_token' }).catch(() => {
      /* noop */
    })
  }

  const tick = async () => {
    if (isCheckingAuth) {
      schedule(currentInterval())
      return
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      consecutiveFailures = Math.min(consecutiveFailures + 1, 5)
      schedule(currentInterval())
      return
    }

    pollingSeconds.value = Math.floor((Date.now() - startedAt) / 1000)
    devLog(`[Polling +${pollingSeconds.value}s, failures=${consecutiveFailures}]`)

    try {
      isCheckingAuth = true
      const result = await auth.checkTelegramLogin(token)
      consecutiveFailures = 0
      devLog(`[Check result]`, result.status)

      if (result.status === 'success') {
        devLog("[Success] /products ga o'tilmoqda...")
        stop()
        await router.push('/products')
        return
      }
      if (result.status === 'expired') {
        stop(t('login.error.expired'))
        return
      }
    } catch (err) {
      consecutiveFailures += 1
      if (import.meta.env.DEV)
        console.error(`[Polling error, failures=${consecutiveFailures}]`, err)
    } finally {
      isCheckingAuth = false
    }

    if (Date.now() - startedAt >= POLL_MAX_WINDOW_MS) {
      stop("Vaqt tugadi, qayta urinib ko'ring")
      return
    }

    schedule(currentInterval())
  }

  const currentInterval = () => {
    if (consecutiveFailures === 0) return POLL_BASE_MS
    const upper = Math.min(POLL_MAX_INTERVAL_MS, POLL_BASE_MS * Math.pow(2, consecutiveFailures))
    return Math.max(POLL_BASE_MS, Math.floor(upper / 2 + Math.random() * (upper / 2)))
  }

  const schedule = (ms: number) => {
    pollingInterval = setTimeout(tick, ms)
  }

  void tick()
}

onMounted(async () => {
  try {
    const { value: storedData } = await Preferences.get({ key: 'polling_token' })
    if (!storedData) return

    const { token, timestamp } = JSON.parse(storedData) as {
      token: string
      timestamp: number
    }

    const elapsed = Date.now() - timestamp
    const maxAge = 5 * 60 * 1000
    if (elapsed > maxAge) {
      await Preferences.remove({ key: 'polling_token' })
      return
    }

    pollingToken.value = token
    error.value = ''
    await startPolling(token)
  } catch (e) {
    if (import.meta.env.DEV) console.error('[Login] Failed to resume polling:', e)
  }
})

onUnmounted(() => {
  clearPollingInterval()
})
</script>

<style scoped>
.login {
  position: relative;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--bg);
  color: var(--text);
  overflow: hidden;
  padding: calc(var(--safe-top) + 16px) 24px calc(var(--safe-bottom) + 24px);
}

/* ---------- Decorative background glows ---------- */
.login__bg {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 0;
}
.login__glow {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.35;
  will-change: opacity;
}
.login__glow--1 {
  top: -80px;
  left: -60px;
  width: 320px;
  height: 320px;
  background: radial-gradient(circle, var(--brand-soft), transparent 70%);
}
.login__glow--2 {
  bottom: 80px;
  right: -100px;
  width: 360px;
  height: 360px;
  background: radial-gradient(circle, var(--brand), transparent 70%);
  opacity: 0.22;
}

/* Dark theme: yashil glow juda yorqin chiqib fonni "kemtilgan" qilardi.
   Opacity va blur yumshatildi, mix-blend bilan fon bilan organik qo'shildi. */
[data-theme='dark'] .login__glow {
  filter: blur(110px);
  mix-blend-mode: screen;
}
[data-theme='dark'] .login__glow--1 {
  opacity: 0.18;
}
[data-theme='dark'] .login__glow--2 {
  opacity: 0.12;
}

.login__inner {
  position: relative;
  z-index: 1;
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  max-width: 480px;
  width: 100%;
  margin: 0 auto;
}

/* ---------- Hero ---------- */
.login__hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding-top: 8vh;
}

.login__mark {
  width: 96px;
  height: 96px;
  margin-bottom: 20px;
  display: grid;
  place-items: center;
  filter: drop-shadow(0 12px 28px var(--brand-tint-strong));
  animation: login-mark-in 600ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)) both;
}
.login__logo {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
}

@keyframes login-mark-in {
  from {
    opacity: 0;
    transform: translateY(8px) scale(0.92);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .login__mark {
    animation: none;
  }
}

.login__title {
  font-family: var(--font-display);
  font-size: 44px;
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.03em;
  margin: 0 0 10px;
  background: linear-gradient(180deg, var(--text), var(--text-secondary));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.login__tagline {
  font: var(--text-callout, var(--text-body-lg));
  color: var(--text-secondary);
  margin: 0;
  letter-spacing: 0.01em;
}

/* ---------- Action zone ---------- */
.login__action {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-top: auto;
  padding: 0 0 24px;
}

.login__cta {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

/* Polling card */
.login__polling {
  padding: 16px 18px;
}
.login__polling-inner {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 14px;
}
.login__polling-text {
  flex: 1;
}
.login__polling-title {
  font: var(--text-headline, var(--text-title-md));
  font-weight: 700;
  color: var(--text);
  margin-bottom: 2px;
}
.login__polling-sub {
  font: var(--text-footnote, var(--text-body-sm));
  color: var(--text-tertiary);
}
.login__mono {
  font-family: var(--font-mono);
  color: var(--brand);
  font-weight: 600;
}
.login__polling-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 10px;
}

/* Trust row */
.login__trust {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  margin-top: 2px;
}
.login__trust-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 500;
  color: var(--text-tertiary);
}
.login__trust-divider {
  width: 1px;
  height: 12px;
  background: var(--separator);
}

/* ---------- Footer ---------- */
.login__footer {
  display: flex;
  justify-content: center;
  padding-top: 8px;
}
.login__privacy {
  background: transparent;
  border: none;
  color: var(--text-tertiary);
  font-size: 13px;
  font-weight: 500;
  padding: 10px 14px;
  border-radius: var(--radius-pill);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition:
    color 150ms ease,
    background-color 150ms ease;
}
.login__privacy:hover {
  color: var(--text);
  background: var(--surface-container-high, rgba(120, 120, 128, 0.1));
}
.login__privacy:active {
  background: var(--brand-tint);
  color: var(--brand);
}

/* ---------- Privacy sheet content ---------- */
.login__policy-text {
  color: var(--text-secondary);
  line-height: 1.5;
  margin: 0 0 18px;
}
.login__policy-h {
  font-size: 13px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--text-tertiary);
  margin: 8px 0 6px;
}
.login__policy-icon {
  width: 32px;
  height: 32px;
  display: grid;
  place-items: center;
  border-radius: 8px;
  flex-shrink: 0;
}

/* ---------- Transition ---------- */
.swap-enter-active,
.swap-leave-active {
  transition:
    opacity 220ms var(--ease-apple, ease),
    transform 280ms var(--ease-apple, ease);
}
.swap-enter-from,
.swap-leave-to {
  opacity: 0;
  transform: translateY(8px);
}
</style>
