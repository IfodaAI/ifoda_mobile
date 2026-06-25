<template>
  <div class="co">
    <!-- Empty guard (cart became empty) -->
    <div v-if="cart.items.length === 0" class="co__empty">
      <div class="co__empty-icon" aria-hidden="true">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.4"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <circle cx="9" cy="21" r="1" />
          <circle cx="20" cy="21" r="1" />
          <path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6" />
        </svg>
      </div>
      <h2 class="co__empty-title">{{ t('checkout.empty.title') }}</h2>
      <p class="co__empty-sub">{{ t('checkout.empty.message') }}</p>
      <button class="co__empty-cta" type="button" @click="router.replace('/products')">
        {{ t('checkout.empty.cta') }}
      </button>
    </div>

    <template v-else>
      <!-- ===== Order summary ===== -->
      <section class="co__card co__order-summary">
        <button
          type="button"
          class="co__sum-header"
          :aria-expanded="orderListOpen"
          @click="orderListOpen = !orderListOpen"
        >
          <div class="co__sum-text">
            <span class="co__sum-count">{{ t('checkout.summary.count', { count: cart.totalCount }) }}</span>
            <span class="co__sum-amount">{{ formatPrice(cart.totalAmount) }}</span>
          </div>
          <svg
            class="co__sum-chev"
            :class="{ 'co__sum-chev--open': orderListOpen }"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>

        <div v-show="orderListOpen" class="co__order-lines">
          <div v-for="it in cart.items" :key="it.skuId" class="co__order-line">
            <div class="co__line-info">
              <p class="co__line-name">{{ it.productName }}</p>
              <p class="co__line-meta">{{ it.quantity }} {{ it.unit }} · {{ it.count }} ta</p>
            </div>
            <p class="co__line-price">{{ formatPrice(it.price * it.count) }}</p>
          </div>
        </div>
      </section>

      <!-- ===== Yetkazib berish ===== -->
      <section class="co__card">
        <h2 class="co__sec-title">{{ t('checkout.delivery.title') }}</h2>
        <div class="co__seg" role="radiogroup" :aria-label="t('checkout.delivery.groupLabel')">
          <button
            type="button"
            class="co__seg-btn"
            :class="{ 'co__seg-btn--active': deliveryMethod === 'PICK_UP' }"
            role="radio"
            :aria-checked="deliveryMethod === 'PICK_UP'"
            @click="deliveryMethod = 'PICK_UP'"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M3 9h18" />
              <path d="M5 9V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v4" />
              <path d="M4 9l1 11a2 2 0 0 0 2 1.8h10a2 2 0 0 0 2-1.8L20 9" />
            </svg>
            <span>{{ t('checkout.delivery.pickup') }}</span>
          </button>
          <button
            type="button"
            class="co__seg-btn"
            :class="{ 'co__seg-btn--active': deliveryMethod === 'DELIVERY' }"
            role="radio"
            :aria-checked="deliveryMethod === 'DELIVERY'"
            @click="deliveryMethod = 'DELIVERY'"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <rect x="1" y="6" width="15" height="11" rx="1" />
              <path d="M16 10h4l3 3v4h-7V10z" />
              <circle cx="6" cy="20" r="2" />
              <circle cx="18" cy="20" r="2" />
            </svg>
            <span>{{ t('checkout.delivery.delivery') }}</span>
          </button>
        </div>

        <!-- Pickup branch -->
        <template v-if="deliveryMethod === 'PICK_UP'">
          <p v-if="pickupLocDenied" class="co__warn">
            {{ t('checkout.pickup.locationDenied') }}
            <button type="button" class="co__link" @click="retryPickupLocation">
              {{ t('checkout.pickup.retryLocation') }}
            </button>
          </p>

          <p v-if="branchesLoading" class="co__hint">{{ t('checkout.pickup.loading') }}</p>
          <p v-else-if="branchesLoadError" class="co__hint co__hint--err">
            {{ branchesLoadError }}
          </p>

          <div v-else-if="branches.length" class="co__branch">
            <div class="co__branch-header">
              <div class="co__branch-icon" aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
              </div>
              <div class="co__branch-text">
                <p class="co__branch-name">
                  {{ selectedBranch?.name }}
                  <span v-if="branchDistanceLabel" class="co__branch-dist">{{
                    branchDistanceLabel
                  }}</span>
                </p>
                <a
                  v-if="selectedBranch?.phone_number"
                  class="co__branch-phone"
                  :href="'tel:' + selectedBranch.phone_number.replace(/\s/g, '')"
                >
                  {{ selectedBranch.phone_number }}
                </a>
              </div>
            </div>

            <BranchMapPreview
              v-if="selectedBranch"
              class="co__branch-map"
              :latitude="selectedBranch.latitude"
              :longitude="selectedBranch.longitude"
            />

            <button type="button" class="co__branch-pick" @click="openBranchPicker">
              <span>{{ t('checkout.pickup.changeBranch') }}</span>
              <svg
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
          </div>
        </template>

        <!-- Delivery address -->
        <template v-if="deliveryMethod === 'DELIVERY'">
          <label class="co__field">
            <span class="co__field-label">{{ t('checkout.address.label') }}</span>
            <input
              v-model="address"
              class="co__input"
              type="text"
              :placeholder="t('checkout.address.placeholder')"
            />
          </label>

          <div class="co__geo">
            <LocationPicker
              :lat="lat"
              :lng="lng"
              @clear="clearLocation"
              @change="onLocationChange"
            />
          </div>
          <p class="co__hint">{{ t('checkout.address.hint') }}</p>
        </template>
      </section>

      <!-- ===== To'lov (faqat DELIVERY uchun) ===== -->
      <section v-if="deliveryMethod === 'DELIVERY'" class="co__card">
        <h2 class="co__sec-title">To'lov</h2>
        <div class="co__seg" role="radiogroup" aria-label="To'lov usuli">
          <button
            type="button"
            class="co__seg-btn"
            :class="{ 'co__seg-btn--active': paymentMethod === 'payme' }"
            role="radio"
            :aria-checked="paymentMethod === 'payme'"
            @click="paymentMethod = 'payme'"
          >
            <span>Payme</span>
          </button>
          <button
            type="button"
            class="co__seg-btn"
            :class="{ 'co__seg-btn--active': paymentMethod === 'click' }"
            role="radio"
            :aria-checked="paymentMethod === 'click'"
            @click="paymentMethod = 'click'"
          >
            <span>Click</span>
          </button>
        </div>
        <p class="co__hint">Yetkazib berish uchun to'lov usuli tanlanadi.</p>
      </section>

      <!-- ===== Aloqa ===== -->
      <section class="co__card">
        <h2 class="co__sec-title">Aloqa</h2>
        <label class="co__field">
          <span class="co__field-label">Telefon</span>
          <input v-model="phone" class="co__input" type="tel" placeholder="+998 __ ___ __ __" />
        </label>
      </section>

      <!-- ===== Sticky submit bar ===== -->
      <div class="co__submit-bar" :class="`co__submit-bar--${platform}`">
        <div class="co__submit-total">
          <span class="co__submit-label">Jami · {{ cart.totalCount }} ta</span>
          <span class="co__submit-sum">{{ formatPrice(cart.totalAmount) }}</span>
        </div>
        <button class="co__submit-btn" type="button" :disabled="isPlacing" @click="placeOrder">
          <svg
            v-if="!isPlacing"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <span v-if="!isPlacing">Tasdiqlash</span>
          <span v-else class="co__submit-loading" aria-live="polite">Yuborilmoqda...</span>
        </button>
      </div>
    </template>

    <!-- Branch picker sheet -->
    <teleport to="body">
      <div
        v-if="branchPickerOpen"
        class="co__sheet-overlay"
        role="dialog"
        aria-modal="true"
        aria-labelledby="bp-title"
        @click.self="cancelBranchPicker"
      >
        <div class="co__sheet" @click.stop>
          <div class="co__sheet-handle" aria-hidden="true" />
          <div class="co__sheet-head">
            <h3 id="bp-title" class="co__sheet-title">Filialni tanlang</h3>
            <button
              class="co__sheet-close"
              type="button"
              aria-label="Yopish"
              @click="cancelBranchPicker"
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
          <div class="co__sheet-list" role="radiogroup" aria-label="Filiallar">
            <label
              v-for="b in sortedBranches"
              :key="b.id"
              class="co__sheet-row"
              :class="{ 'co__sheet-row--checked': tempBranchId === b.id }"
            >
              <span class="co__sheet-text">{{ branchSelectLabel(b) }}</span>
              <input
                v-model="tempBranchId"
                class="co__sheet-radio"
                type="radio"
                :value="b.id"
                name="pickup-branch"
              />
            </label>
          </div>
          <div class="co__sheet-foot">
            <button
              type="button"
              class="co__sheet-btn co__sheet-btn--ghost"
              @click="cancelBranchPicker"
            >
              Bekor qilish
            </button>
            <button
              type="button"
              class="co__sheet-btn co__sheet-btn--primary"
              @click="confirmBranchPicker"
            >
              Tanlash
            </button>
          </div>
        </div>
      </div>
    </teleport>
  </div>
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { Geolocation } from '@capacitor/geolocation'
import { useUiStore } from '../stores/ui'
import { useAuthStore } from '../stores/auth'
import { useCartStore } from '../stores/cart'
import { createOrder } from '../api/orders'
import { fetchBranches, type Branch } from '../api/branches'
import { humanizeApiError, isGloballyHandled } from '../utils/errors'
import { nominatimReverseGeocode } from '../utils/nominatim'
import { openExternalUrl } from '../utils/openExternalUrl'
import { haversineKm, pickNearestBranch, sortBranchesByDistance } from '../utils/distance'

const LocationPicker = defineAsyncComponent(() => import('../components/LocationPicker.vue'))
const BranchMapPreview = defineAsyncComponent(() => import('../components/BranchMapPreview.vue'))

const { t } = useI18n()
const router = useRouter()
const ui = useUiStore()
const auth = useAuthStore()
const cart = useCartStore()

const platform = __IFODA_PLATFORM__

const isPlacing = ref(false)
const orderListOpen = ref(false)
const deliveryMethod = ref<'DELIVERY' | 'PICK_UP'>('DELIVERY')
const address = ref('')
const phone = ref('')
const paymentMethod = ref<'payme' | 'click'>('payme')
const lat = ref('')
const lng = ref('')

const branches = ref<Branch[]>([])
const branchesLoading = ref(false)
const branchesLoadError = ref('')
const selectedBranchId = ref('')
const pickupLocDenied = ref(false)
const checkoutUserLat = ref<number | null>(null)
const checkoutUserLng = ref<number | null>(null)

const branchPickerOpen = ref(false)
const tempBranchId = ref('')

const DEFAULT_LAT = '41.015443'
const DEFAULT_LNG = '71.629846'

const selectedBranch = computed(
  () => branches.value.find((b) => b.id === selectedBranchId.value) ?? null,
)

const sortedBranches = computed(() => {
  const list = branches.value
  const la = checkoutUserLat.value
  const lo = checkoutUserLng.value
  if (la != null && lo != null && Number.isFinite(la) && Number.isFinite(lo)) {
    return sortBranchesByDistance(list, la, lo)
  }
  return [...list].sort((a, b) => a.name.localeCompare(b.name, 'uz'))
})

const branchDistanceLabel = computed(() => {
  const b = selectedBranch.value
  const la = checkoutUserLat.value
  const lo = checkoutUserLng.value
  if (!b || la == null || lo == null) return ''
  const km = haversineKm(la, lo, b.latitude, b.longitude)
  return `≈ ${km < 1 ? (km * 1000).toFixed(0) + ' m' : km.toFixed(1) + ' km'}`
})

function branchSelectLabel(b: Branch): string {
  const la = checkoutUserLat.value
  const lo = checkoutUserLng.value
  if (la != null && lo != null) {
    const km = haversineKm(la, lo, b.latitude, b.longitude)
    const d = km < 1 ? `${(km * 1000).toFixed(0)} m` : `${km.toFixed(1)} km`
    return `${b.name} (${d})`
  }
  return b.name
}

function clearLocation() {
  lat.value = ''
  lng.value = ''
}

function onLocationChange(v: { lat: string; lng: string; address?: string }) {
  lat.value = v.lat
  lng.value = v.lng
  if (v.address && deliveryMethod.value === 'DELIVERY' && !address.value.trim()) {
    address.value = v.address
  }
}

async function loadBranchesForPickup() {
  branchesLoadError.value = ''
  branchesLoading.value = true
  pickupLocDenied.value = false
  checkoutUserLat.value = null
  checkoutUserLng.value = null
  try {
    branches.value = await fetchBranches()
    if (!branches.value.length) {
      branchesLoadError.value = 'Filial topilmadi.'
      return
    }

    try {
      await Geolocation.requestPermissions()
      const pos = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 22000,
        maximumAge: 8000,
      })
      checkoutUserLat.value = pos.coords.latitude
      checkoutUserLng.value = pos.coords.longitude
      const nearest = pickNearestBranch(branches.value, pos.coords.latitude, pos.coords.longitude)
      if (nearest) selectedBranchId.value = nearest.id
    } catch {
      pickupLocDenied.value = true
      if (!selectedBranchId.value || !branches.value.some((b) => b.id === selectedBranchId.value)) {
        selectedBranchId.value = branches.value[0]!.id
      }
    }

    if (!selectedBranchId.value) selectedBranchId.value = branches.value[0]!.id
  } catch (e) {
    branchesLoadError.value = humanizeApiError(e) ?? 'Filiallar yuklanmadi.'
  } finally {
    branchesLoading.value = false
  }
}

async function retryPickupLocation() {
  await loadBranchesForPickup()
}

function openBranchPicker() {
  tempBranchId.value = selectedBranchId.value
  branchPickerOpen.value = true
}

function cancelBranchPicker() {
  branchPickerOpen.value = false
}

function confirmBranchPicker() {
  if (tempBranchId.value) selectedBranchId.value = tempBranchId.value
  branchPickerOpen.value = false
}

function formatPrice(v: number) {
  try {
    return new Intl.NumberFormat('uz-UZ').format(v) + " so'm"
  } catch {
    return `${v} so'm`
  }
}

async function placeOrder() {
  if (cart.items.length === 0) return
  if (deliveryMethod.value === 'DELIVERY' && !address.value.trim()) {
    ui.toast('Manzilni kiriting.', 'error', 2600)
    return
  }
  if (deliveryMethod.value === 'PICK_UP' && !selectedBranchId.value) {
    ui.toast('Filialni tanlang.', 'error', 2600)
    return
  }
  isPlacing.value = true
  try {
    const res = await createOrder({
      order: {
        delivery_method: deliveryMethod.value,
        branch: deliveryMethod.value === 'PICK_UP' ? selectedBranchId.value : undefined,
        shipping_address: deliveryMethod.value === 'DELIVERY' ? address.value.trim() : undefined,
        delivery_latitude:
          deliveryMethod.value === 'DELIVERY' ? lat.value.trim() || undefined : undefined,
        delivery_longitude:
          deliveryMethod.value === 'DELIVERY' ? lng.value.trim() || undefined : undefined,
        phone_number: phone.value.trim() || undefined,
        payment_method: deliveryMethod.value === 'DELIVERY' ? paymentMethod.value : undefined,
      },
      items: cart.items.map((it) => ({
        product: it.skuId,
        quantity: it.count,
      })),
    })
    await cart.clear()
    ui.toast('Buyurtma yaratildi.', 'success', 2200)
    if (res.payment_link) {
      try {
        await openExternalUrl(res.payment_link)
      } catch {
        // ignore
      }
    }
    await router.push(`/orders/${res.order.id}`)
  } catch (e) {
    if (!isGloballyHandled(e)) {
      ui.toast(humanizeApiError(e) ?? 'Buyurtma yaratilmadi.', 'error', 4200)
    }
  } finally {
    isPlacing.value = false
  }
}

onMounted(async () => {
  await cart.ensureLoaded()

  if (!phone.value.trim() && auth.user?.phone_number) {
    phone.value = auth.user.phone_number
  }
  if (!lat.value) lat.value = DEFAULT_LAT
  if (!lng.value) lng.value = DEFAULT_LNG

  if (!address.value.trim() && lat.value && lng.value) {
    const curLat = lat.value
    const curLng = lng.value
    const la = Number(curLat)
    const lo = Number(curLng)
    if (Number.isFinite(la) && Number.isFinite(lo)) {
      nominatimReverseGeocode(la, lo).then((a) => {
        if (address.value.trim()) return
        if (lat.value !== curLat || lng.value !== curLng) return
        if (a) address.value = a
      })
    }
  }
})

watch(deliveryMethod, (m) => {
  if (m === 'PICK_UP') void loadBranchesForPickup()
})
</script>

<style scoped>
.co {
  min-height: 100vh;
  padding: 12px 12px calc(120px + var(--safe-bottom, 0px)) 12px;
  background: var(--bg);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

/* ----- Empty ----- */
.co__empty {
  margin-top: 40px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 24px 18px;
}
.co__empty-icon {
  width: 88px;
  height: 88px;
  border-radius: 50%;
  background: var(--brand-tint, color-mix(in srgb, var(--brand) 12%, transparent));
  color: var(--brand);
  display: grid;
  place-items: center;
  margin-bottom: 16px;
}
.co__empty-icon svg {
  width: 40px;
  height: 40px;
}
.co__empty-title {
  margin: 0 0 4px 0;
  font-family: var(--font-display, var(--font-sans));
  font-size: 20px;
  font-weight: 700;
  color: var(--text);
}
.co__empty-sub {
  margin: 0 0 22px 0;
  font-size: 14px;
  color: var(--text-secondary);
}
.co__empty-cta {
  min-height: 46px;
  padding: 0 24px;
  background: var(--brand);
  color: var(--text-on-brand, #fff);
  border: none;
  border-radius: var(--radius-pill, 999px);
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
}

/* ----- Card ----- */
.co__card {
  background: var(--surface);
  border: 1px solid var(--separator);
  border-radius: 18px;
  padding: 14px 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.co__sec-title {
  margin: 0;
  font-family: var(--font-sans);
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--text-secondary);
}

/* ----- Order summary (collapsible) ----- */
.co__order-summary {
  padding: 0;
  overflow: hidden;
}

.co__sum-header {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px;
  border: none;
  background: transparent;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  text-align: left;
}
.co__sum-header:active {
  background: color-mix(in srgb, var(--text) 4%, transparent);
}

.co__sum-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  flex: 1;
}
.co__sum-count {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--text-secondary);
}
.co__sum-amount {
  font-family: var(--font-display, var(--font-sans));
  font-size: 18px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--text);
  font-variant-numeric: tabular-nums;
}

.co__sum-chev {
  width: 18px;
  height: 18px;
  color: var(--text-secondary);
  transition: transform 220ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
  flex-shrink: 0;
}
.co__sum-chev--open {
  transform: rotate(180deg);
}

.co__order-lines {
  border-top: 1px solid var(--separator);
  padding: 8px 14px 14px;
  display: flex;
  flex-direction: column;
}

.co__order-line {
  display: flex;
  align-items: baseline;
  gap: 12px;
  padding: 8px 0;
  border-bottom: 1px dashed var(--separator);
}
.co__order-line:last-child {
  border-bottom: none;
}

.co__line-info {
  flex: 1;
  min-width: 0;
}
.co__line-name {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--text);
  letter-spacing: -0.01em;
  line-height: 1.35;
}
.co__line-meta {
  margin: 2px 0 0 0;
  font-size: 12px;
  color: var(--text-secondary);
  font-variant-numeric: tabular-nums;
}
.co__line-price {
  margin: 0;
  font-family: var(--font-sans);
  font-size: 14px;
  font-weight: 700;
  color: var(--text);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

/* ----- Segmented control ----- */
.co__seg {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  padding: 4px;
  background: color-mix(in srgb, var(--text) 5%, transparent);
  border-radius: 14px;
}
.co__seg-btn {
  height: 44px;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  border-radius: 10px;
  cursor: pointer;
  font-family: var(--font-sans);
  font-size: 14px;
  font-weight: 600;
  letter-spacing: -0.01em;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition:
    background 200ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    color 200ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    transform 120ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
.co__seg-btn:active {
  transform: scale(0.97);
}
.co__seg-btn svg {
  width: 18px;
  height: 18px;
}
.co__seg-btn--active {
  background: var(--surface);
  color: var(--brand);
  box-shadow:
    0 1px 3px color-mix(in srgb, #000 10%, transparent),
    0 0 0 0.5px var(--separator);
}

/* ----- Fields ----- */
.co__field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.co__field-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary);
  letter-spacing: 0.02em;
}
.co__input {
  height: 46px;
  padding: 0 14px;
  border: 1px solid var(--separator);
  background: var(--bg-elevated);
  color: var(--text);
  border-radius: 12px;
  font-family: var(--font-sans);
  font-size: 15px;
  letter-spacing: -0.01em;
  outline: none;
  transition: border-color 180ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
.co__input:focus {
  border-color: var(--brand);
}

.co__hint {
  margin: 0;
  font-size: 12px;
  line-height: 1.45;
  color: var(--text-secondary);
}
.co__hint--err {
  color: var(--danger);
}

.co__warn {
  margin: 0;
  padding: 10px 12px;
  border-radius: 12px;
  background: color-mix(in srgb, #eab308 15%, transparent);
  border: 1px solid color-mix(in srgb, #eab308 35%, transparent);
  font-size: 12.5px;
  line-height: 1.45;
  color: var(--text);
}
.co__link {
  margin-left: 6px;
  padding: 0;
  border: none;
  background: none;
  color: var(--brand);
  font-weight: 700;
  cursor: pointer;
  text-decoration: underline;
  text-underline-offset: 2px;
}

/* ----- Branch card ----- */
.co__branch {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.co__branch-header {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}
.co__branch-icon {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  background: color-mix(in srgb, var(--brand) 10%, transparent);
  color: var(--brand);
  display: grid;
  place-items: center;
  flex-shrink: 0;
}
.co__branch-icon svg {
  width: 18px;
  height: 18px;
}
.co__branch-text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.co__branch-name {
  margin: 0;
  font-size: 14.5px;
  font-weight: 700;
  color: var(--text);
  letter-spacing: -0.01em;
  line-height: 1.3;
}
.co__branch-dist {
  margin-left: 6px;
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary);
  font-variant-numeric: tabular-nums;
}
.co__branch-phone {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--brand);
  text-decoration: none;
  font-variant-numeric: tabular-nums;
}
.co__branch-phone:active {
  opacity: 0.7;
}

.co__branch-map {
  border-radius: 12px;
  overflow: hidden;
}

.co__branch-pick {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 12px 14px;
  border: 1px solid var(--separator);
  background: var(--bg-elevated);
  border-radius: 12px;
  color: var(--text);
  font-family: var(--font-sans);
  font-size: 13.5px;
  font-weight: 600;
  letter-spacing: -0.01em;
  cursor: pointer;
  transition:
    background 180ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    transform 120ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
.co__branch-pick:active {
  transform: scale(0.99);
  background: color-mix(in srgb, var(--text) 4%, var(--bg-elevated));
}
.co__branch-pick svg {
  width: 16px;
  height: 16px;
  color: var(--text-secondary);
}

.co__geo {
  border-radius: 14px;
  overflow: hidden;
}

/* ----- Sticky submit bar ----- */
.co__submit-bar {
  position: fixed;
  z-index: 28;
  padding: 8px 10px 8px 14px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.co__submit-bar--ios {
  left: 12px;
  right: 12px;
  bottom: calc(12px + var(--safe-bottom, 0px));
  background: var(--surface-elevated, color-mix(in srgb, var(--bg-elevated) 92%, transparent));
  backdrop-filter: var(--glass-blur, blur(24px) saturate(180%));
  -webkit-backdrop-filter: var(--glass-blur, blur(24px) saturate(180%));
  border: 0.5px solid var(--separator);
  border-radius: 20px;
  box-shadow:
    0 10px 28px color-mix(in srgb, #000 16%, transparent),
    0 2px 8px color-mix(in srgb, #000 8%, transparent);
}

.co__submit-bar--android {
  left: 8px;
  right: 8px;
  bottom: calc(8px + var(--safe-bottom, 0px));
  background: var(--surface-container-high, var(--bg-elevated));
  border: none;
  border-radius: 16px;
  box-shadow:
    0 1px 3px color-mix(in srgb, #000 28%, transparent),
    0 4px 10px color-mix(in srgb, #000 14%, transparent);
}

.co__submit-total {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.co__submit-label {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--text-secondary);
  font-variant-numeric: tabular-nums;
}
.co__submit-sum {
  font-family: var(--font-display, var(--font-sans));
  font-size: 18px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--brand);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.co__submit-btn {
  flex: 0 0 auto;
  height: 44px;
  min-width: 140px;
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
    background 180ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    opacity 180ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
.co__submit-btn:hover,
.co__submit-btn:focus-visible {
  background: var(--brand-hover, var(--brand));
}
.co__submit-btn:active {
  transform: scale(0.97);
}
.co__submit-btn:disabled {
  opacity: 0.6;
  cursor: progress;
}
.co__submit-btn svg {
  width: 18px;
  height: 18px;
}
.co__submit-loading {
  font-variant-numeric: tabular-nums;
}

/* ----- Branch picker sheet ----- */
.co__sheet-overlay {
  position: fixed;
  inset: 0;
  z-index: 11000;
  background: color-mix(in srgb, #000 45%, transparent);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding: 0;
  animation: co-overlay-in 200ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}

@keyframes co-overlay-in {
  0% {
    background: transparent;
  }
  100% {
    background: color-mix(in srgb, #000 45%, transparent);
  }
}

.co__sheet {
  width: 100%;
  max-width: 520px;
  max-height: 75vh;
  background: var(--surface);
  border-top-left-radius: 24px;
  border-top-right-radius: 24px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding-bottom: var(--safe-bottom, 0px);
  animation: co-sheet-up 320ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}

@keyframes co-sheet-up {
  0% {
    transform: translateY(100%);
  }
  100% {
    transform: translateY(0);
  }
}

.co__sheet-handle {
  width: 36px;
  height: 5px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--text) 22%, transparent);
  margin: 8px auto 4px;
  flex-shrink: 0;
}

.co__sheet-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 16px 14px;
}
.co__sheet-title {
  margin: 0;
  font-family: var(--font-display, var(--font-sans));
  font-size: 18px;
  font-weight: 700;
  color: var(--text);
  letter-spacing: -0.02em;
}
.co__sheet-close {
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
.co__sheet-close:active {
  background: color-mix(in srgb, var(--text) 12%, transparent);
}
.co__sheet-close svg {
  width: 18px;
  height: 18px;
}

.co__sheet-list {
  overflow: auto;
  flex: 1;
  min-height: 0;
}
.co__sheet-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  cursor: pointer;
  border-bottom: 1px solid var(--separator);
  -webkit-tap-highlight-color: transparent;
}
.co__sheet-row:last-child {
  border-bottom: none;
}
.co__sheet-row:active {
  background: color-mix(in srgb, var(--text) 4%, transparent);
}
.co__sheet-row--checked {
  background: color-mix(in srgb, var(--brand) 8%, transparent);
}
.co__sheet-text {
  font-size: 14.5px;
  font-weight: 500;
  color: var(--text);
  line-height: 1.35;
  flex: 1;
  min-width: 0;
}
.co__sheet-radio {
  width: 22px;
  height: 22px;
  accent-color: var(--brand);
  flex-shrink: 0;
}

.co__sheet-foot {
  display: flex;
  gap: 10px;
  padding: 12px 16px;
  border-top: 1px solid var(--separator);
}
.co__sheet-btn {
  flex: 1;
  height: 46px;
  border-radius: 14px;
  font-family: var(--font-sans);
  font-size: 14.5px;
  font-weight: 700;
  letter-spacing: -0.01em;
  cursor: pointer;
  transition:
    background 180ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1)),
    transform 120ms var(--ease-apple, cubic-bezier(0.32, 0.72, 0, 1));
}
.co__sheet-btn:active {
  transform: scale(0.98);
}
.co__sheet-btn--ghost {
  border: 1px solid var(--separator);
  background: var(--bg-elevated);
  color: var(--text);
}
.co__sheet-btn--primary {
  border: none;
  background: var(--brand);
  color: var(--text-on-brand, #fff);
  box-shadow: 0 4px 14px color-mix(in srgb, var(--brand) 26%, transparent);
}

@media (max-width: 360px) {
  .co__submit-btn span {
    display: none;
  }
  .co__submit-btn {
    min-width: 0;
    width: 56px;
    padding: 0;
  }
}
</style>
