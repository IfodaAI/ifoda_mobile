<template>
  <div class="pd">
    <!-- Loading -->
    <div v-if="isLoading" class="pd__state">
      <div class="pd__skeleton-hero" />
      <div class="pd__skeleton-card">
        <div class="pd__skeleton-line pd__skeleton-line--lg" />
        <div class="pd__skeleton-line pd__skeleton-line--md" />
        <div class="pd__skeleton-line pd__skeleton-line--sm" />
      </div>
    </div>

    <!-- Error -->
    <div v-else-if="error" class="pd__state">
      <div class="pd__error-card">
        <div class="pd__error-icon" aria-hidden="true">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        </div>
        <p class="pd__error-title">Xatolik</p>
        <p class="pd__error-sub">{{ error }}</p>
        <button class="pd__retry" type="button" @click="load(true)">Qayta urinish</button>
      </div>
    </div>

    <!-- Content -->
    <template v-else-if="product">
      <!-- Hero: gallery -->
      <section class="pd__hero">
        <div ref="sliderEl" class="pd__slider" @scroll.passive="onScroll">
          <div v-for="(src, i) in imageUrls" :key="src + i" class="pd__slide">
            <img :src="src" :alt="product.name" loading="lazy" decoding="async" class="pd__img" />
          </div>
        </div>

        <!-- Floating cart shortcut (frosted overlay) -->
        <button type="button" class="pd__cart-fab" aria-label="Savatga o'tish" @click="goToCart">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <circle cx="9" cy="21" r="1" />
            <circle cx="20" cy="21" r="1" />
            <path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6" />
          </svg>
          <Transition name="pd-fab-badge">
            <span
              v-if="totalCartCount > 0"
              :key="totalCartCount"
              class="pd__cart-fab-badge"
              aria-label="Savatdagi son"
              >{{ totalCartCount > 99 ? '99+' : totalCartCount }}</span
            >
          </Transition>
        </button>

        <div v-if="imageUrls.length > 1" class="pd__dots" aria-hidden="true">
          <span
            v-for="(_, i) in imageUrls"
            :key="i"
            class="pd__dot"
            :class="{ 'pd__dot--active': currentSlide === i }"
          />
        </div>
      </section>

      <!-- Main info card -->
      <section class="pd__card pd__card--info">
        <h1 class="pd__name">{{ product.name }}</h1>

        <button class="pd__ai-link" type="button" @click="askAi">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <rect x="4" y="8" width="16" height="11" rx="3" />
            <circle cx="9" cy="13.5" r="1.3" fill="currentColor" stroke="none" />
            <circle cx="15" cy="13.5" r="1.3" fill="currentColor" stroke="none" />
            <path d="M12 8V5" />
            <circle cx="12" cy="4" r="1" fill="currentColor" stroke="none" />
            <path d="M4 12H2M22 12h-2" />
          </svg>
          <span>AI dan ushbu mahsulot haqida so'rash</span>
          <svg
            class="pd__ai-arrow"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>

        <div v-if="(product.product_skus || []).length" class="pd__sku">
          <p class="pd__label">Tanlang</p>
          <div class="pd__chips-wrap">
            <div class="pd__chips">
              <button
                v-for="s in product.product_skus || []"
                :key="s.id"
                type="button"
                class="pd__chip"
                :class="{
                  'pd__chip--active': selectedSkuId === s.id,
                  'pd__chip--in-cart': skuCartCount(s.id) > 0,
                }"
                @click="selectedSkuId = s.id"
              >
                <span
                  v-if="skuCartCount(s.id) > 0 && selectedSkuId !== s.id"
                  class="pd__chip-badge"
                  aria-label="Savatdagi miqdor"
                  >{{ skuCartCount(s.id) }}</span
                >
                <span class="pd__chip-main">{{ s.quantity }} {{ s.unit }}</span>
                <span class="pd__chip-price">{{ formatPrice(s.price) }}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- Description card -->
      <section class="pd__card pd__card--desc">
        <h2 class="pd__sec-title">Tavsif</h2>
        <div class="pd__desc" v-html="safeDescription"></div>
      </section>

      <!-- Sticky bottom action bar -->
      <div class="pd__action-bar" :class="`pd__action-bar--${platform}`">
        <Transition name="pd-cta" mode="out-in">
          <!-- Just added (transient confirmation) -->
          <div v-if="justAdded" key="added" class="pd__added">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="3"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <span>Savatga qo'shildi</span>
          </div>

          <!-- In cart: total + stepper -->
          <div v-else-if="cartCount > 0" key="stepper" class="pd__bar-row">
            <div class="pd__total">
              <span class="pd__total-mult"
                >{{ cartCount }} × {{ formatPriceShort(selectedPrice) }}</span
              >
              <span class="pd__total-sum">{{ formatPrice(selectedPrice * cartCount) }}</span>
            </div>
            <div class="pd__stepper">
              <button
                type="button"
                class="pd__step pd__step--minus"
                aria-label="Kamaytirish"
                @click="onDec"
              >
                <svg
                  v-if="cartCount > 1"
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
                  aria-hidden="true"
                >
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                  <path d="M10 11v6M14 11v6" />
                </svg>
              </button>
              <span class="pd__count" :key="cartCount">{{ cartCount }}</span>
              <button
                type="button"
                class="pd__step pd__step--plus"
                aria-label="Ko'paytirish"
                @click="incCart"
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
          </div>

          <!-- Not in cart: add button with price -->
          <button
            v-else
            key="add"
            type="button"
            class="pd__add"
            :disabled="!selectedSku"
            @click="handleAddToCart"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6" />
            </svg>
            <span class="pd__add-label">Savatga qo'shish</span>
            <span class="pd__add-sep" aria-hidden="true">·</span>
            <span class="pd__add-price">{{ formatPrice(selectedPrice) }}</span>
          </button>
        </Transition>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUiStore } from '../stores/ui'
import { humanizeApiError, isGloballyHandled } from '../utils/errors'
import type { Product } from '../api/products'
import { useProductsStore } from '../stores/products'
import { useCartStore } from '../stores/cart'
import { useChatStore } from '../stores/chat'
import { sanitizeRichHtml } from '../utils/sanitize'

const route = useRoute()
const router = useRouter()
const ui = useUiStore()
const chatStore = useChatStore()
const productsStore = useProductsStore()
const cart = useCartStore()

const product = ref<Product | null>(null)
const isLoading = ref(false)
const error = ref('')
const selectedSkuId = ref<string>('')

// Visual: gallery slide indicator
const sliderEl = ref<HTMLElement | null>(null)
const currentSlide = ref(0)

// Visual: transient "Savatga qo'shildi" confirmation between add and stepper
const justAdded = ref(false)
let justAddedTimer: ReturnType<typeof setTimeout> | null = null

const platform = __IFODA_PLATFORM__

const productId = computed(() => String(route.params.id || ''))

const imageUrls = computed(() => {
  const urls: string[] = []
  if (product.value?.image_thumbnail) urls.push(product.value.image_thumbnail)
  for (const img of product.value?.product_images || []) {
    if (img?.image) urls.push(img.image)
  }
  return Array.from(new Set(urls))
})

const selectedSku = computed(() => {
  const list = product.value?.product_skus || []
  return list.find((s) => s.id === selectedSkuId.value) || list[0] || null
})

const selectedPrice = computed(() => selectedSku.value?.price ?? 0)

const cartCount = computed(() => {
  const id = selectedSku.value?.id
  if (!id) return 0
  const found = cart.items.find((it) => it.skuId === id)
  return found?.count ?? 0
})

const totalCartCount = computed(() => cart.totalCount)

function goToCart() {
  router.push('/basket')
}

function skuCartCount(skuId: string): number {
  const found = cart.items.find((it) => it.skuId === skuId)
  return found?.count ?? 0
}

async function incCart() {
  const sku = selectedSku.value
  if (!sku) return
  await cart.inc(sku.id)
}

async function onDec() {
  const sku = selectedSku.value
  if (!sku) return
  if (cartCount.value <= 1) {
    const ok = await ui.confirm({
      title: 'Savatdan olib tashlash',
      message: 'Ushbu variantni savatdan olib tashlamoqchimisiz?',
      confirmText: 'Olib tashlash',
      cancelText: 'Bekor qilish',
    })
    if (!ok) return
  }
  await cart.dec(sku.id)
}

function formatPrice(v: number) {
  try {
    return new Intl.NumberFormat('uz-UZ').format(v) + " so'm"
  } catch {
    return `${v} so'm`
  }
}

function formatPriceShort(v: number) {
  try {
    return new Intl.NumberFormat('uz-UZ').format(v)
  } catch {
    return String(v)
  }
}

const safeDescription = computed(() => {
  const html = product.value?.description || ''
  const sanitized = sanitizeRichHtml(html)
  return sanitized || '<p class="pd__desc-empty">—</p>'
})

function onScroll() {
  const el = sliderEl.value
  if (!el) return
  const w = el.clientWidth
  if (w <= 0) return
  currentSlide.value = Math.round(el.scrollLeft / w)
}

async function load(force: boolean = false) {
  const id = productId.value
  if (!id) return
  isLoading.value = true
  error.value = ''
  try {
    const p = await productsStore.fetchProductDetail(id, {
      product_skus: true,
      product_images: true,
      force,
    })
    product.value = p
    selectedSkuId.value = p.product_skus?.[0]?.id ?? ''
    if (p.name) {
      ui.setTopBarTitleOverride(`Mahsulot • ${p.name}`)
    }
  } catch (e) {
    console.error(e)
    const msg = humanizeApiError(e) ?? 'Mahsulot yuklanmadi.'
    error.value = msg
    if (!isGloballyHandled(e)) {
      ui.toast(msg, 'error', 4200)
    }
  } finally {
    isLoading.value = false
  }
}

async function handleAddToCart() {
  if (!product.value) return
  const sku = selectedSku.value
  if (!sku) return

  await cart.add(
    {
      skuId: sku.id,
      productId: product.value.id,
      productName: product.value.name,
      image: product.value.image_thumbnail,
      quantity: sku.quantity,
      unit: sku.unit,
      price: sku.price,
    },
    1,
  )

  // Brief in-place confirmation, then morph to stepper
  if (justAddedTimer) clearTimeout(justAddedTimer)
  justAdded.value = true
  justAddedTimer = setTimeout(() => {
    justAdded.value = false
    justAddedTimer = null
  }, 850)
}

function askAi() {
  if (!product.value) return
  const name = product.value.name
  const sku = selectedSku.value
  const skuInfo = sku ? ` (${sku.quantity} ${sku.unit})` : ''
  chatStore.setAutoSend(
    `"${name}"${skuInfo} haqida batafsil ma'lumot bering: qanday ishlatiladi, dozasi, qaysi ekinlarga mos keladi?`,
  )
  router.push('/chat')
}

onMounted(() => load(false))

onBeforeUnmount(() => {
  ui.clearTopBarTitleOverride()
  if (justAddedTimer) clearTimeout(justAddedTimer)
})
</script>

<style scoped>
.pd {
  min-height: 100vh;
  padding: 12px 12px calc(96px + var(--safe-bottom, 0px)) 12px;
  background: var(--bg);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* ----- State (loading / error) ----- */
.pd__state {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.pd__skeleton-hero {
  width: 100%;
  aspect-ratio: 1 / 1;
  border-radius: var(--radius-lg, 20px);
  background: color-mix(in srgb, var(--text) 6%, transparent);
  position: relative;
  overflow: hidden;
}

.pd__skeleton-hero::after,
.pd__skeleton-line::after {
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
  animation: pd-shimmer 1.4s ease-in-out infinite;
}

.pd__skeleton-card {
  background: var(--surface);
  border: 1px solid var(--separator);
  border-radius: var(--radius-lg, 20px);
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.pd__skeleton-line {
  height: 14px;
  border-radius: 8px;
  background: color-mix(in srgb, var(--text) 6%, transparent);
  position: relative;
  overflow: hidden;
}
.pd__skeleton-line--lg {
  width: 70%;
  height: 22px;
}
.pd__skeleton-line--md {
  width: 50%;
}
.pd__skeleton-line--sm {
  width: 35%;
}

@keyframes pd-shimmer {
  100% {
    transform: translateX(100%);
  }
}

.pd__error-card {
  background: var(--surface);
  border: 1px solid var(--separator);
  border-radius: var(--radius-lg, 20px);
  padding: 24px 18px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.pd__error-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: color-mix(in srgb, var(--brand) 12%, transparent);
  color: var(--brand);
  display: grid;
  place-items: center;
  margin-bottom: 4px;
}
.pd__error-icon svg {
  width: 24px;
  height: 24px;
}

.pd__error-title {
  margin: 0;
  font-size: 17px;
  font-weight: 700;
  color: var(--text);
}

.pd__error-sub {
  margin: 0;
  font-size: 14px;
  color: var(--text-secondary);
  line-height: 1.45;
}

.pd__retry {
  margin-top: 10px;
  border: 1px solid var(--separator);
  background: var(--surface);
  color: var(--text);
  border-radius: var(--radius-pill, 999px);
  padding: 10px 22px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 150ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
.pd__retry:active {
  opacity: 0.6;
}

/* ----- Hero gallery ----- */
.pd__hero {
  position: relative;
  background: var(--surface);
  border: 1px solid var(--separator);
  border-radius: var(--radius-lg, 20px);
  overflow: hidden;
}

.pd__slider {
  display: flex;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  -ms-overflow-style: none;
  -webkit-overflow-scrolling: touch;
}
.pd__slider::-webkit-scrollbar {
  display: none;
}

.pd__slide {
  flex: 0 0 100%;
  scroll-snap-align: start;
  aspect-ratio: 1 / 1;
  background: var(--bg-elevated);
}

.pd__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

/* Floating cart shortcut over hero */
.pd__cart-fab {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 44px;
  height: 44px;
  border: none;
  border-radius: 14px;
  background: color-mix(in srgb, #000 28%, transparent);
  backdrop-filter: blur(18px) saturate(180%);
  -webkit-backdrop-filter: blur(18px) saturate(180%);
  color: #fff;
  cursor: pointer;
  display: grid;
  place-items: center;
  box-shadow:
    0 4px 14px color-mix(in srgb, #000 22%, transparent),
    inset 0 0 0 0.5px rgba(255, 255, 255, 0.22);
  transition:
    transform 120ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    background 180ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
  z-index: 2;
}
.pd__cart-fab:active {
  transform: scale(0.92);
  background: color-mix(in srgb, #000 40%, transparent);
}
.pd__cart-fab svg {
  width: 20px;
  height: 20px;
}

.pd__cart-fab-badge {
  position: absolute;
  top: -6px;
  right: -6px;
  min-width: 24px;
  height: 24px;
  padding: 0 7px;
  border-radius: 999px;
  background: var(--brand);
  color: var(--text-on-brand, #fff);
  font-family: var(--font-display, var(--font-sans));
  font-size: 13px;
  font-weight: 800;
  letter-spacing: -0.01em;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow:
    0 3px 10px color-mix(in srgb, var(--brand) 45%, transparent),
    0 0 0 2.5px var(--surface);
  pointer-events: none;
}

.pd-fab-badge-enter-active,
.pd-fab-badge-leave-active {
  transition:
    opacity 220ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    transform 280ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
.pd-fab-badge-enter-from {
  opacity: 0;
  transform: scale(0.3) rotate(-8deg);
}
.pd-fab-badge-leave-to {
  opacity: 0;
  transform: scale(0.6);
}

.pd__dots {
  position: absolute;
  bottom: 12px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 6px;
  padding: 6px 10px;
  background: color-mix(in srgb, #000 35%, transparent);
  border-radius: var(--radius-pill, 999px);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}

.pd__dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.45);
  transition: all 220ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
.pd__dot--active {
  width: 18px;
  border-radius: 999px;
  background: var(--text-on-brand, #fff);
}

/* ----- Cards ----- */
.pd__card {
  background: var(--surface);
  border: 1px solid var(--separator);
  border-radius: var(--radius-lg, 20px);
  padding: 16px;
}

.pd__card--info {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.pd__name {
  margin: 0;
  font-family: var(--font-display, var(--font-sans));
  font-size: 22px;
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: -0.02em;
  color: var(--text);
}

/* AI inline link under product name */
.pd__ai-link {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px 8px 10px;
  border: 1px solid color-mix(in srgb, var(--brand) 28%, var(--separator));
  background: color-mix(in srgb, var(--brand) 7%, var(--surface));
  color: var(--brand);
  border-radius: var(--radius-pill, 999px);
  font-family: var(--font-sans);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: -0.01em;
  cursor: pointer;
  transition:
    background 180ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    transform 120ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
.pd__ai-link:active {
  transform: scale(0.97);
  background: color-mix(in srgb, var(--brand) 14%, var(--surface));
}
.pd__ai-link svg {
  width: 16px;
  height: 16px;
}
.pd__ai-arrow {
  margin-left: -2px;
  opacity: 0.7;
  width: 14px !important;
  height: 14px !important;
}

.pd__label {
  margin: 0 0 8px 0;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--text-secondary);
}

/* SKU chips */
.pd__sku {
  margin: 0;
}

.pd__chips-wrap {
  position: relative;
}
/* Right-edge fade hint when chips overflow */
.pd__chips-wrap::after {
  content: '';
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: 28px;
  pointer-events: none;
  background: linear-gradient(to right, transparent 0%, var(--surface) 100%);
}

.pd__chips {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  scrollbar-width: none;
  padding: 6px 6px 6px 0;
  margin: -6px 0;
}
.pd__chips::-webkit-scrollbar {
  display: none;
}

.pd__chip {
  position: relative;
  flex: 0 0 auto;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 116px;
  padding: 10px 14px;
  border: 1.5px solid var(--separator);
  background: var(--bg-elevated, var(--surface));
  border-radius: 14px;
  cursor: pointer;
  text-align: left;
  transition:
    border-color 180ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    background-color 180ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    transform 120ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
.pd__chip:active {
  transform: scale(0.97);
}
.pd__chip--active {
  border-color: var(--brand);
  background: color-mix(in srgb, var(--brand) 8%, var(--surface));
}
.pd__chip--in-cart {
  border-color: color-mix(in srgb, var(--brand) 55%, var(--separator));
}

.pd__chip-badge {
  position: absolute;
  top: -6px;
  right: -6px;
  min-width: 22px;
  height: 22px;
  padding: 0 6px;
  background: var(--brand);
  color: #fff;
  font-family: var(--font-sans);
  font-size: 12px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow:
    0 2px 8px color-mix(in srgb, var(--brand) 35%, transparent),
    0 0 0 2px var(--surface);
  animation: pd-badge-pop 220ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}

@keyframes pd-badge-pop {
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

.pd__chip-main {
  font-size: 14px;
  font-weight: 700;
  color: var(--text);
}
.pd__chip-price {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary);
}
.pd__chip--active .pd__chip-price {
  color: var(--brand);
}

/* Description */
.pd__sec-title {
  margin: 0 0 12px 0;
  font-size: 15px;
  font-weight: 700;
  color: var(--text);
  letter-spacing: -0.01em;
}

.pd__desc {
  font-size: 14.5px;
  line-height: 1.6;
  color: var(--text);
}
.pd__desc :deep(p) {
  margin: 0 0 10px 0;
}
.pd__desc :deep(p:last-child) {
  margin-bottom: 0;
}
.pd__desc :deep(ul),
.pd__desc :deep(ol) {
  margin: 0 0 10px 18px;
}
.pd__desc :deep(h1),
.pd__desc :deep(h2),
.pd__desc :deep(h3) {
  margin: 14px 0 8px 0;
}
.pd__desc :deep(.pd__desc-empty) {
  margin: 0;
  color: var(--text-secondary);
}

/* ----- Sticky bottom action bar (shared base) ----- */
.pd__action-bar {
  position: fixed;
  z-index: 30;
  padding: 8px;
}

/* iOS — Apple floating glass card */
.pd__action-bar--ios {
  left: 12px;
  right: 12px;
  bottom: calc(12px + var(--safe-bottom, 0px));
  background: var(--surface-elevated, color-mix(in srgb, var(--bg-elevated) 92%, transparent));
  backdrop-filter: var(--glass-blur, blur(24px) saturate(180%));
  -webkit-backdrop-filter: var(--glass-blur, blur(24px) saturate(180%));
  border: 0.5px solid var(--separator);
  border-radius: 22px;
  box-shadow:
    0 12px 36px color-mix(in srgb, #000 18%, transparent),
    0 2px 10px color-mix(in srgb, #000 8%, transparent);
}

/* Android — Material 3 elevated surface, edge-bound */
.pd__action-bar--android {
  left: 8px;
  right: 8px;
  bottom: calc(8px + var(--safe-bottom, 0px));
  background: var(--surface-container-high, var(--bg-elevated));
  border: none;
  border-radius: 16px;
  /* Material elevation level 3 */
  box-shadow:
    0 1px 3px color-mix(in srgb, #000 30%, transparent),
    0 4px 8px color-mix(in srgb, #000 15%, transparent);
}

.pd__bar-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-left: 8px;
}

/* Total (left of stepper) */
.pd__total {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  flex: 1;
}
.pd__total-mult {
  font-family: var(--font-sans);
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.pd__total-sum {
  font-family: var(--font-display, var(--font-sans));
  font-size: 19px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--brand);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

/* Add to cart button */
.pd__add {
  width: 100%;
  height: 52px;
  border: none;
  border-radius: 16px;
  background: var(--brand);
  color: var(--text-on-brand, #fff);
  font-family: var(--font-sans);
  font-size: 15px;
  font-weight: 700;
  letter-spacing: -0.01em;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  box-shadow: 0 4px 16px color-mix(in srgb, var(--brand) 25%, transparent);
  transition:
    transform 120ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    box-shadow 220ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    opacity 180ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
.pd__add:active {
  transform: scale(0.98);
  box-shadow: 0 2px 8px color-mix(in srgb, var(--brand) 25%, transparent);
}
.pd__add:disabled {
  opacity: 0.5;
  box-shadow: none;
  cursor: not-allowed;
}
.pd__add svg {
  width: 20px;
  height: 20px;
}

.pd__add-sep {
  opacity: 0.55;
  font-weight: 400;
}
.pd__add-price {
  font-variant-numeric: tabular-nums;
}

/* ----- Stepper (when item in cart) ----- */
.pd__stepper {
  flex: 0 0 auto;
  height: 52px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px;
  background: var(--brand);
  color: var(--text-on-brand, #fff);
  border-radius: 16px;
  box-shadow: 0 4px 16px color-mix(in srgb, var(--brand) 25%, transparent);
}

.pd__step {
  width: 40px;
  height: 40px;
  border: none;
  background: var(--text-on-brand, #fff);
  color: var(--brand);
  border-radius: 12px;
  display: grid;
  place-items: center;
  cursor: pointer;
  transition:
    transform 120ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    background 180ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    color 180ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
.pd__step:active {
  transform: scale(0.9);
  background: color-mix(in srgb, var(--brand) 12%, var(--text-on-brand, #fff));
}
.pd__step--minus svg:nth-child(2) {
  color: var(--danger);
}
.pd__step svg {
  width: 18px;
  height: 18px;
}

.pd__count {
  min-width: 28px;
  text-align: center;
  font-family: var(--font-display, var(--font-sans));
  font-size: 18px;
  font-weight: 800;
  letter-spacing: -0.01em;
  font-variant-numeric: tabular-nums;
  color: var(--text-on-brand, #fff);
  display: inline-block;
  padding: 0 4px;
  animation: pd-count-pop 220ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}

/* "Just added" transient confirmation (replaces toast) */
.pd__added {
  width: 100%;
  height: 52px;
  background: var(--brand);
  color: var(--text-on-brand, #fff);
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  font-family: var(--font-sans);
  font-size: 16px;
  font-weight: 700;
  letter-spacing: -0.01em;
  box-shadow: 0 4px 20px color-mix(in srgb, var(--brand) 35%, transparent);
  animation: pd-added-pulse 320ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
.pd__added svg {
  width: 22px;
  height: 22px;
  animation: pd-added-check 360ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}

@keyframes pd-added-pulse {
  0% {
    transform: scale(0.94);
  }
  60% {
    transform: scale(1.02);
  }
  100% {
    transform: scale(1);
  }
}
@keyframes pd-added-check {
  0% {
    transform: scale(0.4) rotate(-8deg);
    opacity: 0;
  }
  60% {
    transform: scale(1.2) rotate(0);
    opacity: 1;
  }
  100% {
    transform: scale(1);
  }
}

@keyframes pd-count-pop {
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

/* Transition between add button <-> stepper row */
.pd-cta-enter-active,
.pd-cta-leave-active {
  transition:
    opacity 200ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    transform 260ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
.pd-cta-enter-from {
  opacity: 0;
  transform: scale(0.94) translateY(6px);
}
.pd-cta-leave-to {
  opacity: 0;
  transform: scale(0.96);
}

@media (max-width: 360px) {
  .pd__add-label {
    display: none;
  }
  .pd__total-mult {
    font-size: 11px;
  }
  .pd__total-sum {
    font-size: 17px;
  }
}
</style>
