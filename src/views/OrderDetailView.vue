<template>
  <div class="wrap" :class="`is-${platform}`">
    <!-- Loading skeleton -->
    <div v-if="isLoading" class="content" aria-busy="true" aria-live="polite">
      <div class="card skeleton-card">
        <div class="sk sk-row">
          <span class="sk sk-pill"></span>
          <span class="sk sk-badge"></span>
        </div>
        <div class="sk sk-row sk-row-2">
          <span class="sk sk-line sk-line-sm"></span>
          <span class="sk sk-line sk-line-md"></span>
        </div>
        <div class="sk-meta">
          <span class="sk sk-line"></span>
          <span class="sk sk-line"></span>
          <span class="sk sk-line sk-line-sm"></span>
        </div>
      </div>
      <div class="card skeleton-card">
        <span class="sk sk-line sk-line-sm sk-label"></span>
        <div class="sk-item" v-for="n in 3" :key="n">
          <span class="sk sk-thumb"></span>
          <div class="sk-item-info">
            <span class="sk sk-line"></span>
            <span class="sk sk-line sk-line-sm"></span>
          </div>
          <span class="sk sk-line sk-line-md"></span>
        </div>
      </div>
    </div>

    <!-- Error / empty state -->
    <div v-else-if="error" class="empty">
      <div class="empty-icon" aria-hidden="true">
        <svg
          v-if="platform === 'ios'"
          width="44"
          height="44"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M12 8v4" />
          <circle cx="12" cy="16" r="0.6" fill="currentColor" />
        </svg>
        <svg v-else width="44" height="44" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2a10 10 0 100 20 10 10 0 000-20zm-1 5h2v6h-2V7zm0 8h2v2h-2v-2z" />
        </svg>
      </div>
      <h1 class="empty-title">Buyurtma topilmadi</h1>
      <p class="empty-sub">{{ error }}</p>
      <button class="cta" type="button" @click="load()">Qayta urinish</button>
    </div>

    <!-- Loaded content -->
    <div v-else-if="order" class="content">
      <!-- Status / summary header card -->
      <section class="card header-card">
        <div class="header-top">
          <div class="id-block">
            <span class="section-label">№</span>
            <span class="order-id">#{{ shortId(order.id) }}</span>
          </div>
          <span
            class="status-pill"
            :style="{
              background: statusBg(order.status),
              borderColor: statusBorder(order.status),
              color: statusText(order.status),
            }"
          >
            {{ statusLabel(order.status) }}
          </span>
        </div>

        <div class="header-amount-row">
          <span class="date">{{ formatDate(order.created_date) }}</span>
          <span class="amount">{{ formatPrice(order.amount) }}</span>
        </div>

        <div class="meta">
          <div class="meta-row">
            <span class="meta-key">Yetkazish</span>
            <span class="meta-val">{{ order.delivery_method }}</span>
          </div>
          <div v-if="order.shipping_address" class="meta-row">
            <span class="meta-key">Manzil</span>
            <span class="meta-val">{{ order.shipping_address }}</span>
          </div>
          <div v-if="order.phone_number" class="meta-row">
            <span class="meta-key">Telefon</span>
            <span class="meta-val">{{ order.phone_number }}</span>
          </div>
        </div>
      </section>

      <!-- Items -->
      <section class="card">
        <h2 class="section-label as-h2">Mahsulotlar</h2>
        <div class="items">
          <div v-for="it in order.order_items" :key="it.id" class="item">
            <div class="thumbBox" aria-hidden="true">
              <img
                v-if="itemThumb(it)"
                class="thumb"
                :src="itemThumb(it) ?? ''"
                :alt="itemLabel(it)"
                loading="lazy"
                decoding="async"
              />
              <span v-else class="thumbFallback">{{
                itemLabel(it).slice(0, 2).toUpperCase()
              }}</span>
            </div>
            <div class="item-info">
              <p class="item-name">{{ itemLabel(it) }}</p>
              <p class="item-qty">{{ it.quantity }} × {{ itemUnitLabel(it) }}</p>
            </div>
            <p class="item-price">{{ formatPrice(it.price) }}</p>
          </div>
        </div>
      </section>

      <!-- Payment -->
      <section class="card pay-card">
        <h2 class="section-label as-h2">To‘lov</h2>
        <div class="pay">
          <button class="pay-btn" type="button" :disabled="isPaying" @click="pay('payme')">
            <span class="pay-btn-label">Payme</span>
          </button>
          <button class="pay-btn" type="button" :disabled="isPaying" @click="pay('click')">
            <span class="pay-btn-label">Click</span>
          </button>
        </div>
        <p class="hint">To‘lov linki tashqi brauzerda ochiladi.</p>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useUiStore } from '../stores/ui'
import { humanizeApiError, isGloballyHandled } from '../utils/errors'
import { openExternalUrl } from '../utils/openExternalUrl'
import {
  getOrder,
  getPaymentLink,
  type Order,
  type OrderItem,
  type OrderStatus,
} from '../api/orders'

const route = useRoute()
const ui = useUiStore()

const order = ref<Order | null>(null)
const isLoading = ref(true)
const isPaying = ref(false)
const error = ref('')

const id = computed(() => String(route.params.id || ''))

function statusLabel(s: OrderStatus) {
  const m: Record<OrderStatus, string> = {
    PENDING: 'Kutilmoqda',
    PROCESSING: 'Jarayonda',
    IN_TRANSIT: 'Yo‘lda',
    COMPLETED: 'Yetkazildi',
    REJECTED: 'Bekor qilindi',
  }
  return m[s] ?? s
}

function statusBorder(s: OrderStatus) {
  const m: Record<OrderStatus, string> = {
    PENDING: 'rgba(245, 158, 11, 0.28)',
    PROCESSING: 'rgba(59, 130, 246, 0.28)',
    IN_TRANSIT: 'rgba(99, 102, 241, 0.28)',
    COMPLETED: 'rgba(22, 163, 74, 0.28)',
    REJECTED: 'rgba(153, 27, 27, 0.22)',
  }
  return m[s] ?? 'rgba(15, 23, 42, 0.12)'
}

function statusBg(s: OrderStatus) {
  const m: Record<OrderStatus, string> = {
    PENDING: 'rgba(245, 158, 11, 0.10)',
    PROCESSING: 'rgba(59, 130, 246, 0.10)',
    IN_TRANSIT: 'rgba(99, 102, 241, 0.10)',
    COMPLETED: 'rgba(22, 163, 74, 0.10)',
    REJECTED: 'rgba(153, 27, 27, 0.08)',
  }
  return m[s] ?? 'rgba(15, 23, 42, 0.04)'
}

function statusText(s: OrderStatus) {
  const m: Record<OrderStatus, string> = {
    PENDING: '#b45309',
    PROCESSING: '#1d4ed8',
    IN_TRANSIT: '#4338ca',
    COMPLETED: '#15803d',
    REJECTED: '#991b1b',
  }
  return m[s] ?? 'var(--color-text)'
}

function shortId(v: string) {
  return v.slice(0, 8)
}

/**
 * With `?product=true` the backend nests: order_item.product (SKU) .product
 * (Product). This helper walks both levels and gracefully falls back to a
 * short id if the response is unexpanded (older cache, list endpoint).
 */
function itemLabel(it: OrderItem): string {
  const p = it.product
  if (typeof p === 'string') return shortId(p)
  const inner = p.product
  if (inner) return inner.name || inner.package_code || inner.spic || shortId(inner.id)
  return shortId(p.id)
}

function itemThumb(it: OrderItem): string | null {
  const p = it.product
  if (typeof p === 'string') return null
  return p.product?.image_thumbnail || null
}

/**
 * SKU-level "how much per pack" label, e.g. "100 ml" or "5 kg". Shown next
 * to the ordered quantity so the user knows each line's package size.
 */
function itemUnitLabel(it: OrderItem): string {
  const p = it.product
  if (typeof p === 'string') return 'dona'
  const q = p.quantity
  const u = p.unit || ''
  if (typeof q === 'number' && q > 0) {
    return u ? `${q} ${u}` : `${q} dona`
  }
  return u || 'dona'
}

function formatPrice(v: number) {
  try {
    return new Intl.NumberFormat('uz-UZ').format(v) + ' so‘m'
  } catch {
    return `${v} so‘m`
  }
}

function formatDate(iso: string) {
  try {
    const d = new Date(iso)
    if (Number.isNaN(d.getTime())) return ''
    return d.toLocaleString('uz-UZ', { year: 'numeric', month: '2-digit', day: '2-digit' })
  } catch {
    return ''
  }
}

async function load() {
  isLoading.value = true
  error.value = ''
  try {
    order.value = await getOrder(id.value)
  } catch (e) {
    const msg = humanizeApiError(e) ?? 'Buyurtma yuklanmadi.'
    error.value = msg
    if (!isGloballyHandled(e)) {
      ui.toast(msg, 'error', 4200)
    }
  } finally {
    isLoading.value = false
  }
}

async function pay(method: 'payme' | 'click') {
  if (!order.value) return
  isPaying.value = true
  try {
    const { payment_url } = await getPaymentLink(order.value.id, method)
    await openExternalUrl(payment_url)
  } catch (e) {
    if (!isGloballyHandled(e)) {
      ui.toast(humanizeApiError(e) ?? 'Payment link olinmadi.', 'error', 4200)
    }
  } finally {
    isPaying.value = false
  }
}

onMounted(load)

// Visual-only: platform flag for adaptive styling
const platform = __IFODA_PLATFORM__
</script>

<style scoped>
.wrap {
  min-height: 100vh;
  padding: 16px 16px calc(96px + var(--safe-bottom, 0px)) 16px;
  background: var(--bg);
  font-family: var(--font-sans);
  color: var(--text);
}

.content {
  display: grid;
  gap: 12px;
}

/* ---------- Card base ---------- */
.card {
  background: var(--surface);
  border: 1px solid var(--separator);
  border-radius: 18px;
  padding: 16px;
}

/* ---------- Section labels & headings ---------- */
.section-label {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--text-secondary);
}

.as-h2 {
  display: block;
  margin: 0 0 12px 0;
}

/* ---------- Header card ---------- */
.header-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.id-block {
  display: grid;
  gap: 4px;
  min-width: 0;
}

.order-id {
  font-family: var(--font-display);
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--text);
}

.status-pill {
  font-size: 12px;
  font-weight: 600;
  padding: 6px 10px;
  border-radius: var(--radius-pill);
  border: 1px solid transparent;
  white-space: nowrap;
  align-self: flex-start;
}

.header-amount-row {
  margin-top: 14px;
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
}

.date {
  color: var(--text-tertiary);
  font-size: 13px;
}

.amount {
  font-family: var(--font-display);
  font-size: 20px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--brand);
}

.meta {
  margin-top: 14px;
  border-top: 1px solid var(--separator);
  padding-top: 12px;
  display: grid;
  gap: 8px;
}

.meta-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  font-size: 14px;
}

.meta-key {
  color: var(--text-secondary);
  font-weight: 500;
  flex-shrink: 0;
}

.meta-val {
  color: var(--text);
  text-align: right;
  font-weight: 500;
  word-break: break-word;
}

/* ---------- Items ---------- */
.items {
  display: grid;
  gap: 10px;
}

.item {
  display: grid;
  grid-template-columns: 64px 1fr auto;
  align-items: center;
  gap: 12px;
  border: 1px solid var(--separator);
  border-radius: 14px;
  padding: 10px 12px;
  background: var(--bg-elevated);
  transition:
    transform 180ms var(--ease-apple),
    background 180ms var(--ease-apple);
}

.thumbBox {
  width: 64px;
  height: 64px;
  border-radius: 14px;
  background: var(--bg-elevated);
  border: 1px solid color-mix(in srgb, var(--brand) 18%, transparent);
  display: grid;
  place-items: center;
  overflow: hidden;
  flex-shrink: 0;
}

.thumb {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.thumbFallback {
  font-size: 13px;
  font-weight: 700;
  color: var(--brand);
  font-family: var(--font-display);
}

.item-info {
  min-width: 0;
  display: grid;
  gap: 3px;
}

.item-name {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.item-qty {
  margin: 0;
  font-size: 12px;
  color: var(--text-secondary);
}

.item-price {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--text);
  white-space: nowrap;
}

/* ---------- Payment ---------- */
.pay {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.pay-btn {
  height: 48px;
  border-radius: var(--radius-pill);
  border: none;
  background: var(--brand);
  color: var(--text-on-brand);
  font-family: var(--font-sans);
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 6px 16px color-mix(in srgb, var(--brand) 28%, transparent);
  transition:
    transform 160ms var(--ease-apple),
    background 160ms var(--ease-apple);
}

.pay-btn:active:not(:disabled) {
  transform: scale(0.97);
  background: var(--brand-hover);
}

.pay-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  box-shadow: none;
}

.pay-btn-label {
  display: inline-block;
}

.hint {
  margin: 12px 0 0 0;
  color: var(--text-tertiary);
  font-size: 12px;
  text-align: center;
}

/* ---------- Empty / error state ---------- */
.empty {
  min-height: 60vh;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 14px;
  padding: 24px 16px;
  text-align: center;
}

.empty-icon {
  width: 96px;
  height: 96px;
  border-radius: 50%;
  background: var(--brand-tint);
  display: grid;
  place-items: center;
  color: var(--brand);
  margin-bottom: 4px;
}

.empty-title {
  margin: 0;
  font-family: var(--font-display);
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--text);
}

.empty-sub {
  margin: 0;
  font-size: 14px;
  color: var(--text-secondary);
  max-width: 280px;
  line-height: 1.5;
}

.cta {
  margin-top: 8px;
  height: 48px;
  padding: 0 28px;
  border: none;
  border-radius: var(--radius-pill);
  background: var(--brand);
  color: var(--text-on-brand);
  font-family: var(--font-sans);
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 8px 20px color-mix(in srgb, var(--brand) 30%, transparent);
  transition:
    transform 160ms var(--ease-apple),
    background 160ms var(--ease-apple);
}

.cta:active {
  transform: scale(0.97);
  background: var(--brand-hover);
}

/* ---------- Skeleton ---------- */
.skeleton-card {
  display: grid;
  gap: 12px;
}

.sk {
  display: inline-block;
  background: color-mix(in srgb, var(--text) 7%, transparent);
  border-radius: 8px;
  position: relative;
  overflow: hidden;
}

.sk::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    transparent 0%,
    color-mix(in srgb, var(--text) 5%, transparent) 50%,
    transparent 100%
  );
  transform: translateX(-100%);
  animation: bs-shimmer 1.4s infinite var(--ease-apple);
}

@keyframes bs-shimmer {
  100% {
    transform: translateX(100%);
  }
}

.sk-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.sk-row-2 {
  margin-top: 4px;
}

.sk-pill {
  width: 110px;
  height: 22px;
  border-radius: 8px;
}

.sk-badge {
  width: 78px;
  height: 22px;
  border-radius: var(--radius-pill);
}

.sk-line {
  height: 14px;
  width: 100%;
  border-radius: 6px;
}

.sk-line-sm {
  width: 40%;
}
.sk-line-md {
  width: 60%;
}

.sk-label {
  width: 35%;
  margin-bottom: 4px;
}

.sk-meta {
  display: grid;
  gap: 8px;
  margin-top: 6px;
  padding-top: 12px;
  border-top: 1px solid var(--separator);
}

.sk-item {
  display: grid;
  grid-template-columns: 64px 1fr auto;
  gap: 12px;
  align-items: center;
  padding: 10px 0;
  border-top: 1px solid var(--separator);
}

.sk-item:first-of-type {
  border-top: none;
}

.sk-thumb {
  width: 64px;
  height: 64px;
  border-radius: 14px;
}

.sk-item-info {
  display: grid;
  gap: 6px;
}

/* ---------- Platform tweaks ---------- */
.is-android .card {
  border-radius: 16px;
}

.is-android .pay-btn,
.is-android .cta {
  box-shadow:
    0 1px 3px rgba(0, 0, 0, 0.28),
    0 4px 10px rgba(0, 0, 0, 0.14);
}
</style>
