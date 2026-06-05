<template>
  <div class="bs">
    <!-- Loading: skeleton list -->
    <div v-if="isLoading" class="bs__state">
      <div v-for="i in 3" :key="i" class="bs__skeleton-row">
        <div class="bs__skeleton-thumb" />
        <div class="bs__skeleton-info">
          <div class="bs__skeleton-line bs__skeleton-line--lg" />
          <div class="bs__skeleton-line bs__skeleton-line--sm" />
          <div class="bs__skeleton-line bs__skeleton-line--md" />
        </div>
      </div>
    </div>

    <!-- Empty -->
    <div v-else-if="cart.items.length === 0" class="bs__empty">
      <div class="bs__empty-icon" :class="`bs__empty-icon--${platform}`" aria-hidden="true">
        <svg
          v-if="platform === 'ios'"
          class="bs__empty-svg"
          viewBox="0 0 48 48"
          fill="none"
          stroke="currentColor"
          stroke-width="2.4"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M8 12h4l3.6 17.8a3 3 0 0 0 3 2.4h13a3 3 0 0 0 3-2.3L38 17H14" />
          <circle cx="19" cy="40" r="2.2" fill="currentColor" stroke="none" />
          <circle cx="32" cy="40" r="2.2" fill="currentColor" stroke="none" />
        </svg>
        <svg v-else class="bs__empty-svg" viewBox="0 0 48 48" fill="currentColor">
          <path
            d="M30.5 16 24 7l-6.5 9H10a2 2 0 0 0-2 2.4l3.2 17.2A2 2 0 0 0 13.2 37h21.6a2 2 0 0 0 2-1.4L40 18.4A2 2 0 0 0 38 16h-7.5zM20 14l4-5.5L28 14h-8zM24 30a4 4 0 1 1 0-8 4 4 0 0 1 0 8z"
          />
        </svg>
      </div>
      <h2 class="bs__empty-title">{{ t('basket.empty.title') }}</h2>
      <p class="bs__empty-sub">{{ t('basket.empty.message') }}</p>
      <button class="bs__empty-cta" type="button" @click="router.replace('/products')">
        {{ t('basket.empty.cta') }}
      </button>
    </div>

    <!-- List -->
    <template v-else>
      <ul class="bs__list" role="list">
        <li
          v-for="it in cart.items"
          :key="it.skuId"
          class="bs__item"
          role="button"
          tabindex="0"
          @click="goToProduct(it.productId)"
          @keydown.enter.prevent="goToProduct(it.productId)"
          @keydown.space.prevent="goToProduct(it.productId)"
        >
          <div class="bs__thumb" aria-hidden="true">
            <img
              v-if="it.image"
              :src="it.image"
              :alt="it.productName"
              loading="lazy"
              decoding="async"
            />
            <span v-else class="bs__thumb-fallback">IF</span>
          </div>

          <div class="bs__info">
            <p class="bs__name">{{ it.productName }}</p>
            <p class="bs__meta">
              {{
                t('basket.item.meta', {
                  quantity: it.quantity,
                  unit: it.unit,
                  price: formatPriceShort(it.price),
                })
              }}
            </p>
            <p class="bs__line-total">{{ formatPrice(it.price * it.count) }}</p>
          </div>

          <div class="bs__stepper" @click.stop>
            <button
              type="button"
              class="bs__step"
              :aria-label="it.count > 1 ? t('basket.item.decrease') : t('basket.item.remove')"
              @click="onDec(it.skuId, it.count, it.productName)"
            >
              <svg
                v-if="it.count > 1"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.4"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              <svg
                v-else
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                class="bs__step-trash"
                aria-hidden="true"
              >
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                <path d="M10 11v6M14 11v6" />
              </svg>
            </button>
            <span class="bs__count" :key="it.count">{{ it.count }}</span>
            <button
              type="button"
              class="bs__step"
              :aria-label="t('basket.item.increase')"
              @click="cart.inc(it.skuId)"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.4"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            </button>
          </div>
        </li>
      </ul>

      <!-- Sticky summary bar -->
      <div class="bs__summary" :class="`bs__summary--${platform}`">
        <div class="bs__total">
          <span class="bs__total-label">{{
            t('basket.summary.totalLabel', { count: cart.totalCount })
          }}</span>
          <span class="bs__total-sum">{{ formatPrice(cart.totalAmount) }}</span>
        </div>

        <button class="bs__order" type="button" @click="openCheckout">
          <ShoppingCartIcon :size="20" />
          <span>{{ t('basket.checkout.cta') }}</span>
        </button>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useUiStore } from '../stores/ui'
import { useCartStore } from '../stores/cart'
import ShoppingCartIcon from '../components/icons/ShoppingCartIcon.vue'

const { t } = useI18n()
const router = useRouter()
const ui = useUiStore()
const cart = useCartStore()

const platform = __IFODA_PLATFORM__

const isLoading = ref(true)

onMounted(async () => {
  await cart.ensureLoaded()
  isLoading.value = false
})

function formatPrice(v: number) {
  const sum = t('basket.currency.sum')
  try {
    return new Intl.NumberFormat('uz-UZ').format(v) + ' ' + sum
  } catch {
    return `${v} ${sum}`
  }
}

function formatPriceShort(v: number) {
  try {
    return new Intl.NumberFormat('uz-UZ').format(v)
  } catch {
    return String(v)
  }
}

function goToProduct(productId: string) {
  if (!productId) return
  router.push(`/products/${productId}`)
}

async function onDec(skuId: string, count: number, name: string) {
  if (count <= 1) {
    const ok = await ui.confirm({
      title: t('basket.remove.title'),
      message: t('basket.remove.message', { name }),
      confirmText: t('basket.remove.confirm'),
      cancelText: t('basket.remove.cancel'),
    })
    if (!ok) return
  }
  await cart.dec(skuId)
}

function openCheckout() {
  router.push('/checkout')
}
</script>

<style scoped>
/* ===== Main view (list + summary + empty/loading) ===== */
.bs {
  /* 100% (not 100vh) so the page fits the scroll container; vh is the full
     viewport and would exceed .app-shell (which gives room to TopBar + nav),
     forcing scroll even when there is only one item. Padding-bottom is now
     just breathing room — BottomNav is in flow, not fixed, so nothing to
     clear. */
  min-height: 100%;
  padding: 12px;
  background: var(--bg);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

/* ----- Skeleton loading ----- */
.bs__state {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.bs__skeleton-row {
  display: grid;
  grid-template-columns: 64px 1fr;
  gap: 12px;
  background: var(--surface);
  border: 1px solid var(--separator);
  border-radius: 18px;
  padding: 12px;
}

.bs__skeleton-thumb {
  width: 64px;
  height: 64px;
  border-radius: 14px;
  background: color-mix(in srgb, var(--text) 6%, transparent);
  position: relative;
  overflow: hidden;
}

.bs__skeleton-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
  justify-content: center;
}

.bs__skeleton-line {
  height: 12px;
  border-radius: 6px;
  background: color-mix(in srgb, var(--text) 6%, transparent);
  position: relative;
  overflow: hidden;
}
.bs__skeleton-line--lg {
  width: 70%;
  height: 14px;
}
.bs__skeleton-line--md {
  width: 40%;
}
.bs__skeleton-line--sm {
  width: 25%;
  height: 10px;
}

.bs__skeleton-thumb::after,
.bs__skeleton-line::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    transparent 0%,
    color-mix(in srgb, var(--text) 8%, transparent) 50%,
    transparent 100%
  );
  transform: translateX(-100%);
  animation: bs-shimmer 1.4s ease-in-out infinite;
}

@keyframes bs-shimmer {
  100% {
    transform: translateX(100%);
  }
}

/* ----- Empty state ----- */
.bs__empty {
  margin-top: 40px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 24px 18px;
}

.bs__empty-icon {
  width: 104px;
  height: 104px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  margin-bottom: 18px;
  color: var(--brand);
}
.bs__empty-icon--ios {
  background: var(--brand-tint, color-mix(in srgb, var(--brand) 12%, transparent));
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--brand) 14%, transparent),
    0 8px 24px color-mix(in srgb, var(--brand) 14%, transparent);
}
.bs__empty-icon--android {
  background: var(--brand-tint, color-mix(in srgb, var(--brand) 18%, transparent));
}
.bs__empty-svg {
  width: 52px;
  height: 52px;
  display: block;
}
.bs__empty-icon--android .bs__empty-svg {
  width: 48px;
  height: 48px;
}

.bs__empty-title {
  margin: 0 0 6px 0;
  font-family: var(--font-display, var(--font-sans));
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--text);
}

.bs__empty-sub {
  margin: 0 0 24px 0;
  font-size: 14px;
  line-height: 1.5;
  color: var(--text-secondary);
  max-width: 280px;
}

.bs__empty-cta {
  min-height: 48px;
  padding: 0 28px;
  background: var(--brand);
  color: var(--text-on-brand, #fff);
  border: none;
  border-radius: var(--radius-pill, 999px);
  font-family: var(--font-sans);
  font-size: 15px;
  font-weight: 700;
  letter-spacing: -0.01em;
  cursor: pointer;
  box-shadow: 0 4px 16px color-mix(in srgb, var(--brand) 25%, transparent);
  transition: transform 120ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
.bs__empty-cta:active {
  transform: scale(0.97);
}

/* ----- List ----- */
.bs__list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.bs__item {
  display: grid;
  grid-template-columns: 64px 1fr auto;
  gap: 12px;
  align-items: center;
  background: var(--surface);
  border: 1px solid var(--separator);
  border-radius: 18px;
  padding: 12px;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  outline: none;
  transition:
    transform 140ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    background 180ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    border-color 180ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
.bs__item:active {
  transform: scale(0.985);
  background: color-mix(in srgb, var(--text) 4%, var(--surface));
}
.bs__item:focus-visible {
  border-color: color-mix(in srgb, var(--brand) 50%, var(--separator));
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--brand) 18%, transparent);
}

.bs__thumb {
  width: 64px;
  height: 64px;
  border-radius: 14px;
  background: var(--bg-elevated);
  overflow: hidden;
  display: grid;
  place-items: center;
  color: var(--brand);
  font-weight: 800;
  border: 1px solid color-mix(in srgb, var(--brand) 18%, var(--separator));
}
.bs__thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.bs__thumb-fallback {
  font-family: var(--font-display, var(--font-sans));
  font-size: 16px;
  letter-spacing: -0.01em;
}

.bs__info {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.bs__name {
  margin: 0;
  font-family: var(--font-sans);
  font-size: 14.5px;
  font-weight: 600;
  line-height: 1.3;
  color: var(--text);
  letter-spacing: -0.01em;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.bs__meta {
  margin: 0;
  font-size: 12px;
  color: var(--text-secondary);
  font-variant-numeric: tabular-nums;
}

.bs__line-total {
  margin: 2px 0 0 0;
  font-family: var(--font-display, var(--font-sans));
  font-size: 15px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--brand);
  font-variant-numeric: tabular-nums;
}

/* ----- Per-item stepper ----- */
.bs__stepper {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 4px;
  background: var(--brand);
  border-radius: 14px;
  box-shadow: 0 2px 10px color-mix(in srgb, var(--brand) 22%, transparent);
}

.bs__step {
  width: 34px;
  height: 34px;
  border: none;
  background: var(--text-on-brand, #fff);
  color: var(--brand);
  border-radius: 10px;
  display: grid;
  place-items: center;
  cursor: pointer;
  transition:
    transform 120ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    background 180ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
.bs__step:active {
  transform: scale(0.9);
  background: color-mix(in srgb, var(--brand) 12%, var(--text-on-brand, #fff));
}
.bs__step svg {
  width: 16px;
  height: 16px;
}
.bs__step-trash {
  color: var(--danger);
}

.bs__count {
  min-width: 24px;
  text-align: center;
  font-family: var(--font-display, var(--font-sans));
  font-size: 15px;
  font-weight: 800;
  letter-spacing: -0.01em;
  color: var(--text-on-brand, #fff);
  font-variant-numeric: tabular-nums;
  padding: 0 4px;
  animation: bs-count-pop 220ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}

@keyframes bs-count-pop {
  0% {
    transform: scale(0.7);
    opacity: 0;
  }
  60% {
    transform: scale(1.12);
    opacity: 1;
  }
  100% {
    transform: scale(1);
  }
}

/* ----- Sticky summary bar ----- */
.bs__summary {
  position: fixed;
  z-index: 28;
  padding: 8px 10px 8px 12px;
  display: flex;
  align-items: center;
  gap: 12px;
  animation: bs-summary-slide-up 320ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}

@keyframes bs-summary-slide-up {
  0% {
    opacity: 0;
    transform: translateY(12px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

.bs__summary--ios {
  left: 12px;
  right: 12px;
  bottom: calc(80px + var(--safe-bottom, 0px));
  background: var(--surface-elevated, color-mix(in srgb, var(--bg-elevated) 92%, transparent));
  backdrop-filter: var(--glass-blur, blur(24px) saturate(180%));
  -webkit-backdrop-filter: var(--glass-blur, blur(24px) saturate(180%));
  border: 0.5px solid var(--separator);
  border-radius: 20px;
  box-shadow:
    0 10px 28px color-mix(in srgb, #000 16%, transparent),
    0 2px 8px color-mix(in srgb, #000 8%, transparent);
}

.bs__summary--android {
  left: 8px;
  right: 8px;
  bottom: calc(78px + var(--safe-bottom, 0px));
  background: var(--surface-container-high, var(--bg-elevated));
  border: none;
  border-radius: 16px;
  box-shadow:
    0 1px 3px color-mix(in srgb, #000 28%, transparent),
    0 4px 10px color-mix(in srgb, #000 14%, transparent);
}

.bs__total {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.bs__total-label {
  font-family: var(--font-sans);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--text-secondary);
  font-variant-numeric: tabular-nums;
}

.bs__total-sum {
  font-family: var(--font-display, var(--font-sans));
  font-size: 18px;
  font-weight: 700;
  line-height: 1.15;
  letter-spacing: -0.02em;
  color: var(--brand);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.bs__order {
  flex: 0 0 auto;
  height: 44px;
  min-width: 130px;
  padding: 0 18px;
  border: none;
  border-radius: 14px;
  background: var(--brand);
  color: var(--text-on-brand, #fff);
  font-family: var(--font-sans);
  font-size: 14px;
  font-weight: 700;
  letter-spacing: -0.01em;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  box-shadow: 0 4px 14px color-mix(in srgb, var(--brand) 28%, transparent);
  transition:
    transform 120ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    box-shadow 200ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    background 180ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
.bs__order:hover,
.bs__order:focus-visible {
  background: var(--brand-hover, var(--brand));
}
.bs__order:active {
  transform: scale(0.97);
  box-shadow: 0 2px 8px color-mix(in srgb, var(--brand) 28%, transparent);
}
.bs__order svg {
  width: 18px;
  height: 18px;
}

@media (max-width: 360px) {
  .bs__order {
    min-width: 0;
    width: 44px;
    padding: 0;
  }
  .bs__order span {
    display: none;
  }
}
</style>
