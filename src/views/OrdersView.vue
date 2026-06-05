<template>
  <div class="wrap" :class="`platform-${platform}`">
    <!-- Loading state: skeleton cards -->
    <div v-if="isLoading" class="list" aria-busy="true" aria-live="polite">
      <div v-for="n in 4" :key="`sk-${n}`" class="order skeleton-card">
        <div class="row">
          <span class="sk sk-id"></span>
          <span class="sk sk-pill"></span>
        </div>
        <div class="row2">
          <span class="sk sk-date"></span>
          <span class="sk sk-amount"></span>
        </div>
      </div>
    </div>

    <!-- Error state -->
    <div v-else-if="error" class="empty-state">
      <div class="empty-circle empty-circle--danger" aria-hidden="true">
        <svg
          viewBox="0 0 24 24"
          width="44"
          height="44"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <circle cx="12" cy="12" r="9"></circle>
          <line x1="12" y1="8" x2="12" y2="13"></line>
          <circle cx="12" cy="16.5" r="0.6" fill="currentColor"></circle>
        </svg>
      </div>
      <h1 class="empty-title">{{ t('orders.error.loadFailedTitle') }}</h1>
      <p class="empty-sub">{{ error }}</p>
      <button class="cta" type="button" @click="load()">{{ t('orders.list.retry') }}</button>
    </div>

    <!-- Empty state -->
    <div v-else-if="orders.length === 0" class="empty-state">
      <div class="empty-circle" aria-hidden="true">
        <svg
          v-if="platform === 'ios'"
          viewBox="0 0 24 24"
          width="46"
          height="46"
          fill="none"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M6 7h12l-1.2 11.2a2 2 0 0 1-2 1.8H9.2a2 2 0 0 1-2-1.8L6 7Z"></path>
          <path d="M9 7V5.5a3 3 0 0 1 6 0V7"></path>
        </svg>
        <svg v-else viewBox="0 0 24 24" width="46" height="46" fill="currentColor">
          <path
            d="M7 7h10l-1 11.2a2 2 0 0 1-2 1.8h-4a2 2 0 0 1-2-1.8L7 7Zm2-1.5A3 3 0 0 1 12 2.5a3 3 0 0 1 3 3V7h-1.5V5.5A1.5 1.5 0 0 0 12 4a1.5 1.5 0 0 0-1.5 1.5V7H9V5.5Z"
          ></path>
        </svg>
      </div>
      <h1 class="empty-title">{{ t('orders.empty.list.title') }}</h1>
      <p class="empty-sub">{{ t('orders.empty.list.message') }}</p>
      <button class="cta" type="button" @click="router.push('/products')">
        {{ t('orders.empty.list.cta') }}
      </button>
    </div>

    <!-- Orders list -->
    <div v-else class="list">
      <button v-for="o in orders" :key="o.id" class="order" type="button" @click="openStub(o.id)">
        <div class="row">
          <span class="id">#{{ shortId(o.id) }}</span>
          <span class="status" :class="`status--${String(o.status).toLowerCase()}`">
            {{ statusLabel(o.status) }}
          </span>
        </div>
        <div class="row2">
          <span class="muted">{{ formatDate(o.created_date) }}</span>
          <span class="amount">{{ formatPrice(o.amount) }}</span>
        </div>
        <span class="chev" aria-hidden="true">
          <svg
            viewBox="0 0 24 24"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <polyline points="9 6 15 12 9 18"></polyline>
          </svg>
        </span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useUiStore } from '../stores/ui'
import { humanizeApiError, isGloballyHandled } from '../utils/errors'
import { getOrders, type Order, type OrderStatus } from '../api/orders'

const { t } = useI18n()
const ui = useUiStore()
const router = useRouter()
const platform = __IFODA_PLATFORM__

const orders = ref<Order[]>([])
const isLoading = ref(true)
const error = ref('')

function statusLabel(s: OrderStatus) {
  const m: Record<OrderStatus, string> = {
    PENDING: t('orders.status.pending'),
    PROCESSING: t('orders.status.processing'),
    IN_TRANSIT: t('orders.status.inTransit'),
    COMPLETED: t('orders.status.completed'),
    REJECTED: t('orders.status.rejected'),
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

function shortId(id: string) {
  return id.slice(0, 8)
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
    const data = await getOrders(1, 30)
    orders.value = data.results
  } catch (e) {
    const msg = humanizeApiError(e) ?? 'Buyurtmalarni yuklab bo‘lmadi.'
    error.value = msg
    if (!isGloballyHandled(e)) {
      ui.toast(msg, 'error', 4200)
    }
  } finally {
    isLoading.value = false
  }
}

function openStub(id: string) {
  router.push(`/orders/${id}`)
}

onMounted(() => {
  load()
})
</script>

<style scoped>
.wrap {
  /* min-height: 100% — app-shell balandligini to'ldiradi, ortiq scroll
     yaratmaydi. Content ko'p bo'lsa app-shell o'z-o'zidan scroll qiladi. */
  min-height: 100%;
  padding: 12px 16px calc(24px + var(--safe-bottom, 0px)) 16px;
  background: var(--bg);
  font-family: var(--font-sans);
}

/* ---------- Section label ---------- */
.section-label {
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--text-secondary);
  padding: 4px 4px 6px;
}

/* ---------- List ---------- */
.list {
  display: grid;
  gap: 10px;
}

/* ---------- Order card ---------- */
.order {
  position: relative;
  width: 100%;
  text-align: left;
  background: var(--surface);
  border: 1px solid var(--separator);
  border-radius: 18px;
  padding: 14px 36px 14px 16px;
  cursor: pointer;
  transition:
    transform 180ms var(--ease-apple),
    background 180ms var(--ease-apple),
    border-color 180ms var(--ease-apple);
  -webkit-tap-highlight-color: transparent;
}

.order:active {
  transform: scale(0.985);
  background: color-mix(in srgb, var(--surface) 92%, var(--text) 8%);
}

.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.row2 {
  margin-top: 10px;
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
}

.id {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 15px;
  letter-spacing: -0.01em;
  color: var(--text);
}

.muted {
  color: var(--text-secondary);
  font-size: 13px;
}

.amount {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 16px;
  letter-spacing: -0.01em;
  color: var(--brand);
}

.chev {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--text-tertiary);
}

/* ---------- Status pills ---------- */
.status {
  font-size: 12px;
  font-weight: 600;
  padding: 6px 10px;
  border-radius: var(--radius-pill);
  white-space: nowrap;
  line-height: 1;
  letter-spacing: 0.01em;
}

.status--completed {
  background: var(--brand-tint);
  color: var(--brand);
}

.status--pending {
  background: color-mix(in srgb, #eab308 14%, transparent);
  color: color-mix(in srgb, #eab308 78%, var(--text) 22%);
}

.status--processing {
  background: color-mix(in srgb, var(--text) 8%, transparent);
  color: var(--text-secondary);
}

.status--in_transit {
  background: color-mix(in srgb, var(--brand) 12%, transparent);
  color: var(--brand);
}

.status--rejected {
  background: color-mix(in srgb, var(--danger) 12%, transparent);
  color: var(--danger);
}

/* ---------- Skeleton ---------- */
.skeleton-card {
  pointer-events: none;
}

.sk {
  display: inline-block;
  border-radius: 8px;
  background: linear-gradient(
    90deg,
    color-mix(in srgb, var(--text) 6%, transparent) 0%,
    color-mix(in srgb, var(--text) 12%, transparent) 50%,
    color-mix(in srgb, var(--text) 6%, transparent) 100%
  );
  background-size: 200% 100%;
  animation: bs-shimmer 1.4s linear infinite;
}

.sk-id {
  width: 90px;
  height: 16px;
}
.sk-pill {
  width: 84px;
  height: 22px;
  border-radius: var(--radius-pill);
}
.sk-date {
  width: 90px;
  height: 13px;
}
.sk-amount {
  width: 110px;
  height: 18px;
}

@keyframes bs-shimmer {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

/* ---------- Empty / error state ---------- */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 56px 24px 32px;
  gap: 10px;
}

.empty-circle {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  background: var(--brand-tint);
  color: var(--brand);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 10px;
}

.empty-circle--danger {
  background: color-mix(in srgb, var(--danger) 14%, transparent);
  color: var(--danger);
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
  color: var(--text-secondary);
  font-size: 14px;
  line-height: 1.5;
  max-width: 320px;
}

.cta {
  margin-top: 14px;
  height: 48px;
  padding: 0 28px;
  border: none;
  border-radius: var(--radius-pill);
  background: var(--brand);
  color: var(--text-on-brand);
  font-family: var(--font-sans);
  font-weight: 600;
  font-size: 15px;
  cursor: pointer;
  box-shadow: 0 8px 22px color-mix(in srgb, var(--brand) 32%, transparent);
  transition:
    transform 160ms var(--ease-apple),
    box-shadow 160ms var(--ease-apple);
}

.cta:active {
  transform: scale(0.97);
  box-shadow: 0 4px 12px color-mix(in srgb, var(--brand) 24%, transparent);
}

/* Platform tuning */
.platform-android .order {
  border-radius: 16px;
}
.platform-ios .order {
  border-radius: 18px;
}
</style>
