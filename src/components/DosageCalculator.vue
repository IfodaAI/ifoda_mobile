<template>
  <teleport to="body">
    <transition name="sheet">
      <div v-if="modelValue" class="overlay" @click.self="close">
        <div class="sheet">
          <div class="handle"></div>

          <div class="head">
            <div class="headTitle">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.6"
                stroke-linecap="round"
                stroke-linejoin="round"
                width="18"
                height="18"
                aria-hidden="true"
              >
                <path
                  d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2v-4M9 21H5a2 2 0 0 1-2-2v-4m0 0h18"
                />
              </svg>
              <span>Doza kalkulyatori</span>
            </div>
            <button class="closeBtn" type="button" @click="close" aria-label="Yopish">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                width="18"
                height="18"
              >
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          <!-- Form -->
          <div v-if="!result" class="body">
            <div class="field">
              <label class="label">Ekin turi *</label>
              <input
                v-model="form.crop"
                class="input"
                type="text"
                placeholder="bug'doy, pomidor, gilos..."
                :disabled="loading"
              />
            </div>

            <div class="field">
              <label class="label">Maydon / miqdor *</label>
              <div class="areaRow">
                <input
                  v-model.number="form.area_value"
                  class="input areaInput"
                  type="number"
                  min="0.01"
                  placeholder="30"
                  :disabled="loading"
                />
                <select v-model="form.area_unit" class="input unitSelect" :disabled="loading">
                  <option value="sotka">sotka</option>
                  <option value="gektar">gektar</option>
                  <option value="m2">m²</option>
                  <option value="dona">dona (daraxt/tup)</option>
                </select>
              </div>
            </div>

            <div class="field">
              <label class="label">Muammo / maqsad <span class="optional">(ixtiyoriy)</span></label>
              <input
                v-model="form.problem"
                class="input"
                type="text"
                placeholder="zang kasalligi, o'g'itlash, hasharot..."
                :disabled="loading"
              />
            </div>

            <p v-if="error" class="errMsg">{{ error }}</p>

            <button
              class="calcBtn"
              type="button"
              :disabled="loading || !canSubmit"
              @click="calculate"
            >
              <span v-if="loading" class="spinner"></span>
              <span v-else>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  width="16"
                  height="16"
                  style="margin-right: 6px; vertical-align: -2px"
                >
                  <path
                    d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2v-4M9 21H5a2 2 0 0 1-2-2v-4m0 0h18"
                  />
                </svg>
                Hisoblash
              </span>
            </button>
          </div>

          <!-- Results -->
          <div v-else class="body">
            <div class="summary">
              <p class="summaryText">{{ result.summary }}</p>
              <button class="resetBtn" type="button" @click="result = null">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  width="14"
                  height="14"
                >
                  <path d="M3 12a9 9 0 0 1 15.5-6.3L21 8" />
                  <path d="M21 3v5h-5" />
                  <path d="M21 12a9 9 0 0 1-15.5 6.3L3 16" />
                  <path d="M3 21v-5h5" />
                </svg>
                Qayta hisoblash
              </button>
            </div>

            <div class="items">
              <div v-for="item in result.items" :key="item.sku_id" class="resultItem">
                <div class="itemInfo">
                  <p class="itemName">{{ item.product_name }}</p>
                  <p class="itemSku">{{ item.sku_label }}</p>
                  <p class="itemExpl">{{ item.dose_explanation }}</p>
                </div>
                <div class="itemRight">
                  <p class="itemQty">{{ item.qty_needed }} {{ item.unit }}</p>
                  <p class="itemPrice">{{ formatPrice(item.total_price) }}</p>
                  <button
                    class="addBtn"
                    type="button"
                    @click="addToCart(item)"
                    :disabled="addedIds.has(item.sku_id)"
                  >
                    <span v-if="addedIds.has(item.sku_id)">✓</span>
                    <span v-else>+ Savat</span>
                  </button>
                </div>
              </div>
            </div>

            <div class="totalRow">
              <span class="totalLabel">Jami taxminiy narx</span>
              <span class="totalValue">{{ formatPrice(result.total_price) }}</span>
            </div>

            <p v-if="result.note" class="noteText">{{ result.note }}</p>
          </div>
        </div>
      </div>
    </transition>
  </teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { calculateDosage, type DosageResponse, type DosageItem } from '../api/aiFeatures'
import { useCartStore } from '../stores/cart'
import type { CartUnit } from '../stores/cart'
import { useUiStore } from '../stores/ui'

const props = defineProps<{ modelValue: boolean }>()
const emit = defineEmits<{ 'update:modelValue': [val: boolean] }>()

const cart = useCartStore()
const ui = useUiStore()

const form = ref({
  crop: '',
  area_value: '' as number | '',
  area_unit: 'sotka' as const,
  problem: '',
})
const loading = ref(false)
const error = ref('')
const result = ref<DosageResponse | null>(null)
const addedIds = ref(new Set<string>())

const canSubmit = computed(
  () => form.value.crop.trim() && form.value.area_value !== '' && Number(form.value.area_value) > 0,
)

watch(
  () => props.modelValue,
  (v) => {
    if (!v) {
      result.value = null
      error.value = ''
      addedIds.value = new Set()
    }
  },
)

function close() {
  emit('update:modelValue', false)
}

async function calculate() {
  if (!canSubmit.value) return
  error.value = ''
  loading.value = true
  try {
    result.value = await calculateDosage({
      crop: form.value.crop.trim(),
      area_value: Number(form.value.area_value),
      area_unit: form.value.area_unit,
      problem: form.value.problem.trim() || undefined,
    })
  } catch (e: unknown) {
    const msg = (e as { response?: { data?: { error?: string } } })?.response?.data?.error
    error.value = msg || "Hisoblashda xatolik. Qayta urinib ko'ring."
  } finally {
    loading.value = false
  }
}

async function addToCart(item: DosageItem) {
  await cart.add(
    {
      skuId: item.sku_id,
      productId: item.product_id,
      productName: item.product_name,
      image: null,
      quantity: item.qty_needed,
      unit: (item.unit || 'kg') as CartUnit,
      price: item.price_per_unit,
    },
    item.qty_needed,
  )
  addedIds.value = new Set([...addedIds.value, item.sku_id])
  ui.toast(`${item.product_name} savatga qo'shildi`, 'success', 2000)
}

function formatPrice(v: number) {
  try {
    return new Intl.NumberFormat('uz-UZ').format(v) + " so'm"
  } catch {
    return `${v} so'm`
  }
}
</script>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(12, 20, 16, 0.45);
  z-index: 10000;
  display: flex;
  align-items: flex-end;
}

.sheet {
  width: 100%;
  max-height: 88dvh;
  background: var(--color-surface);
  border-radius: 24px 24px 0 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.handle {
  width: 40px;
  height: 4px;
  border-radius: 999px;
  background: var(--color-border);
  margin: 10px auto 0;
  flex-shrink: 0;
}

.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px 10px;
  flex-shrink: 0;
  border-bottom: 1px solid var(--color-border);
}

.headTitle {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 700;
  color: var(--color-text);
}

.closeBtn {
  width: 32px;
  height: 32px;
  border: none;
  background: var(--color-bg);
  border-radius: 10px;
  cursor: pointer;
  display: grid;
  place-items: center;
  color: var(--color-muted);
}

.body {
  overflow-y: auto;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding-bottom: calc(16px + env(safe-area-inset-bottom, 0px));
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.label {
  font-size: 12px;
  font-weight: 700;
  color: var(--color-muted);
  letter-spacing: 0.2px;
}

.optional {
  font-weight: 500;
  color: var(--color-muted);
}

.input {
  border: 1px solid var(--color-border);
  background: var(--color-bg);
  border-radius: 12px;
  padding: 11px 12px;
  font-size: 14px;
  color: var(--color-text);
  outline: none;
  transition: border-color 0.15s;
  width: 100%;
  font-family: inherit;
}

.input:focus {
  border-color: var(--color-primary);
}

.areaRow {
  display: flex;
  gap: 8px;
}

.areaInput {
  flex: 1;
}

.unitSelect {
  width: 140px;
  flex-shrink: 0;
  cursor: pointer;
}

.calcBtn {
  border: none;
  background: var(--color-primary);
  color: #fff;
  border-radius: 14px;
  padding: 13px;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  width: 100%;
  transition: opacity 0.15s;
}

.calcBtn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.spinner {
  display: inline-block;
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
  vertical-align: middle;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.errMsg {
  margin: 0;
  font-size: 13px;
  color: #991b1b;
  background: #fef2f2;
  border: 1px solid rgba(153, 27, 27, 0.12);
  border-radius: 10px;
  padding: 10px 12px;
}

/* Results */
.summary {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.summaryText {
  margin: 0;
  font-size: 13px;
  color: var(--color-muted);
  flex: 1;
  line-height: 1.4;
}

.resetBtn {
  border: none;
  background: none;
  color: var(--color-primary);
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 0;
  flex-shrink: 0;
}

.items {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.resultItem {
  background: var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: 14px;
  padding: 12px;
  display: flex;
  gap: 10px;
  align-items: flex-start;
}

.itemInfo {
  flex: 1;
  min-width: 0;
}

.itemName {
  margin: 0;
  font-size: 14px;
  font-weight: 700;
  color: var(--color-text);
}

.itemSku {
  margin: 2px 0 0 0;
  font-size: 11px;
  color: var(--color-muted);
}

.itemExpl {
  margin: 4px 0 0 0;
  font-size: 11px;
  color: var(--color-muted);
  line-height: 1.4;
}

.itemRight {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
  flex-shrink: 0;
}

.itemQty {
  margin: 0;
  font-family: var(--font-display);
  font-size: 15px;
  font-weight: 500;
  color: var(--color-primary);
}

.itemPrice {
  margin: 0;
  font-family: var(--font-display);
  font-size: 13px;
  color: var(--color-accent);
}

.addBtn {
  border: none;
  background: var(--color-primary);
  color: #fff;
  border-radius: 8px;
  padding: 6px 10px;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  transition: opacity 0.15s;
  white-space: nowrap;
}

.addBtn:disabled {
  background: #22c55e;
  opacity: 1;
  cursor: default;
}

.totalRow {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding: 12px 0 0;
  border-top: 1px solid var(--color-border);
}

.totalLabel {
  font-size: 13px;
  color: var(--color-muted);
}

.totalValue {
  font-family: var(--font-display);
  font-size: 20px;
  font-weight: 500;
  color: var(--color-accent);
}

.noteText {
  margin: 0;
  font-size: 12px;
  color: var(--color-muted);
  background: var(--color-primary-50);
  border-radius: 10px;
  padding: 10px 12px;
  line-height: 1.45;
}

/* Transition */
.sheet-enter-active,
.sheet-leave-active {
  transition: transform 0.28s cubic-bezier(0.32, 0.72, 0, 1);
}
.sheet-enter-from,
.sheet-leave-to {
  transform: translateY(100%);
}
.sheet-enter-active .overlay,
.sheet-leave-active .overlay {
  transition: opacity 0.28s ease;
}
</style>
